import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { User } from '../users/user.entity';
import { RateLimiter } from '../common/rate-limiter';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

// 5 failed attempts per IP + email, then a 15-minute pause
const loginLimiter = new RateLimiter(5, 15 * 60 * 1000);

/** Whole seconds, so a fresh token (iat in seconds) is never older than the cut-off. */
const nowFloor = () => new Date(Math.floor(Date.now() / 1000) * 1000);

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit() {
    // Only used to create the first account; later changes are made in the back office
    const email = this.configService.get<string>('ADMIN_EMAIL');
    const password = this.configService.get<string>('ADMIN_PASSWORD');
    if (!email || !password) {
      this.logger.warn('ADMIN_EMAIL / ADMIN_PASSWORD are not set: no admin account was created.');
      return;
    }
    await this.usersService.ensureDefaultAdmin(email, password);
    this.logger.log('Admin account ready');
  }

  private publicUser(user: User) {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
    };
  }

  private sign(user: User) {
    return this.jwtService.signAsync({ sub: user.id, email: user.email, role: user.role });
  }

  async login(dto: LoginDto, ip: string) {
    const key = `${ip}:${dto.email.toLowerCase().trim()}`;
    if (loginLimiter.isBlocked(key)) {
      const minutes = Math.ceil(loginLimiter.retryAfter(key) / 60);
      throw new HttpException(
        `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const user = await this.usersService.findByEmail(dto.email);
    const ok = user ? await bcrypt.compare(dto.password, user.passwordHash) : false;
    if (!user || !ok) {
      loginLimiter.hit(key);
      throw new UnauthorizedException('Email or password is incorrect');
    }

    loginLimiter.reset(key);
    const previousLogin = user.lastLoginAt;
    user.lastLoginAt = new Date();
    await this.usersService.save(user);

    return {
      accessToken: await this.sign(user),
      user: { ...this.publicUser(user), lastLoginAt: previousLogin },
    };
  }

  async me(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) throw new UnauthorizedException();
    return this.publicUser(user);
  }

  /** Changes the password and signs out every other session. */
  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.usersService.findById(userId);
    if (!user) throw new UnauthorizedException();
    if (!(await bcrypt.compare(dto.currentPassword, user.passwordHash))) {
      throw new BadRequestException('Your current password is incorrect');
    }
    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException('Choose a password different from the current one');
    }
    user.passwordHash = await bcrypt.hash(dto.newPassword, 12);
    user.sessionsValidAfter = nowFloor();
    await this.usersService.save(user);
    return { accessToken: await this.sign(user), user: this.publicUser(user) };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.usersService.findById(userId);
    if (!user) throw new UnauthorizedException();

    const email = dto.email.toLowerCase().trim();
    if (email !== user.email) {
      if (!dto.currentPassword || !(await bcrypt.compare(dto.currentPassword, user.passwordHash))) {
        throw new BadRequestException('Enter your current password to change the sign-in email');
      }
      const taken = await this.usersService.findByEmail(email);
      if (taken && taken.id !== user.id) throw new ConflictException('This email is already used');
      user.email = email;
    }
    user.name = dto.name.trim();
    await this.usersService.save(user);
    return { accessToken: await this.sign(user), user: this.publicUser(user) };
  }

  /** Invalidates every token, then hands this session a fresh one. */
  async signOutEverywhere(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) throw new UnauthorizedException();
    user.sessionsValidAfter = nowFloor();
    await this.usersService.save(user);
    return { accessToken: await this.sign(user) };
  }
}
