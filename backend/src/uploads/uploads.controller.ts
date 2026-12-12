import {
  BadRequestException,
  Controller,
  InternalServerErrorException,
  Post,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { Request } from 'express';
import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import { join } from 'path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

const storage = memoryStorage();

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'video/ogg': 'ogv',
};

const mediaFileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: (error: Error | null, acceptFile: boolean) => void,
) => {
  const allowedMime =
    /^(image\/(jpeg|jpg|png|webp|avif|gif)|video\/(mp4|webm|quicktime|ogg))$/i;
  if (!allowedMime.test(file.mimetype)) {
    return cb(
      new BadRequestException(
        'Unsupported file. Use images (JPG, PNG, WEBP, AVIF) or videos (MP4, WEBM, MOV).',
      ),
      false,
    );
  }
  cb(null, true);
};

@Controller('api/uploads')
export class UploadsController {
  constructor(private readonly configService: ConfigService) {
    cloudinary.config({
      cloud_name: this.configService.get<string>('CLOUDINARY_CLOUD_NAME'),
      api_key: this.configService.get<string>('CLOUDINARY_API_KEY'),
      api_secret: this.configService.get<string>('CLOUDINARY_API_SECRET'),
    });
  }

  private cloudinaryReady(): boolean {
    const cloudName = this.configService.get<string>('CLOUDINARY_CLOUD_NAME');
    const apiKey = this.configService.get<string>('CLOUDINARY_API_KEY');
    const apiSecret = this.configService.get<string>('CLOUDINARY_API_SECRET');
    return Boolean(cloudName && apiKey && apiSecret && cloudName !== 'your_cloud_name');
  }

  private uploadBufferToCloudinary(file: Express.Multer.File): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'eicad/projects', resource_type: 'auto' },
        (error, result) => {
          if (error || !result) {
            return reject(new InternalServerErrorException(error?.message || 'Cloudinary upload failed'));
          }
          resolve(result);
        },
      );
      stream.end(file.buffer);
    });
  }

  /** Saves to ./uploads (served at /uploads) when Cloudinary isn't set up. */
  private async saveLocally(file: Express.Multer.File): Promise<string> {
    const ext = (EXTENSIONS[file.mimetype.toLowerCase()] ?? 'bin');
    const name = `${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;
    const dir = join(process.cwd(), 'uploads');
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, name), file.buffer);
    return `/uploads/${name}`;
  }

  private async store(file: Express.Multer.File) {
    if (this.cloudinaryReady()) {
      const result = await this.uploadBufferToCloudinary(file);
      return { filename: result.public_id, url: result.secure_url };
    }
    const url = await this.saveLocally(file);
    return { filename: url.split('/').pop() as string, url };
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage,
      fileFilter: mediaFileFilter,
      limits: { fileSize: 100 * 1024 * 1024 },
    }),
  )
  async uploadSingle(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file received');
    }
    const result = await this.store(file);
    return {
      filename: result.filename,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      path: result.url,
      url: result.url,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('multiple')
  @UseInterceptors(
    FilesInterceptor('files', 20, {
      storage,
      fileFilter: mediaFileFilter,
      limits: { fileSize: 100 * 1024 * 1024 },
    }),
  )
  async uploadMultiple(@UploadedFiles() files: Express.Multer.File[]) {
    if (!files || files.length === 0) {
      throw new BadRequestException('No file received');
    }
    const results = await Promise.all(files.map((file) => this.store(file)));
    return results.map((result, idx) => ({
      filename: result.filename,
      originalName: files[idx].originalname,
      mimetype: files[idx].mimetype,
      size: files[idx].size,
      path: result.url,
      url: result.url,
    }));
  }
}
