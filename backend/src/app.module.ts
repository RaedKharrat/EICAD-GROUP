import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { types } from 'pg';

// "timestamp" columns hold UTC (the database default); read them as UTC,
// not as the server's local time, so "2 minutes ago" is right everywhere
types.setTypeParser(1114, (value: string) => new Date(`${value.replace(' ', 'T')}Z`));
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ProjectsModule } from './projects/projects.module';
import { UploadsModule } from './uploads/uploads.module';
import { User } from './users/user.entity';
import { Project } from './projects/project.entity';
import { SettingsModule } from './settings/settings.module';
import { SiteSettings } from './settings/settings.entity';
import { InquiriesModule } from './inquiries/inquiries.module';
import { Inquiry } from './inquiries/inquiry.entity';
import { StatsModule } from './stats/stats.module';
import { ProjectViewDay } from './stats/project-view-day.entity';

import { DatabaseLockdown } from './common/database-lockdown';
import { HealthController } from './common/health.controller';

const ENTITIES = [User, Project, SiteSettings, Inquiry, ProjectViewDay];

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const databaseUrl = configService.get<string>('DATABASE_URL');
        if (databaseUrl) {
          return {
            type: 'postgres',
            url: databaseUrl,
            // Hosted databases require TLS; their certificate authority isn't in Node's list
            ssl: { rejectUnauthorized: false },
            extra: { max: 5 },
            entities: ENTITIES,
            synchronize: true,
          };
        }
        return {
          type: 'postgres',
          host: configService.get<string>('DB_HOST') || 'localhost',
          port: parseInt(configService.get<string>('DB_PORT') || '5432', 10),
          username: configService.get<string>('DB_USERNAME') || 'postgres',
          password: configService.get<string>('DB_PASSWORD') || 'postgres',
          database: configService.get<string>('DB_DATABASE') || 'eicad_db',
          entities: ENTITIES,
          synchronize: true,
        };
      },
    }),
    UsersModule,
    AuthModule,
    ProjectsModule,
    UploadsModule,
    SettingsModule,
    InquiriesModule,
    StatsModule,
  ],
  controllers: [HealthController],
  providers: [DatabaseLockdown],
})
export class AppModule {}
