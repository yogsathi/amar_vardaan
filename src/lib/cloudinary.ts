import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { env } from './env';

export const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
]);

export const ALLOWED_VIDEO_MIMES = new Set(['video/mp4', 'video/webm']);

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50MB

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
  );
}

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export interface UploadResult {
  url: string;
  publicId: string;
  resourceType: 'image' | 'video';
  format: string;
  width?: number;
  height?: number;
  sizeBytes: number;
}

export async function uploadMediaFile(
  buffer: Buffer,
  mimeType: string,
  originalFilename: string
): Promise<UploadResult> {
  const isImage = ALLOWED_IMAGE_MIMES.has(mimeType);
  const isVideo = ALLOWED_VIDEO_MIMES.has(mimeType);

  if (!isImage && !isVideo) {
    throw new Error('Unsupported file type. Allowed: JPEG, PNG, WebP, AVIF, GIF, MP4, WebM.');
  }

  if (isImage && buffer.byteLength > MAX_IMAGE_BYTES) {
    throw new Error('Image exceeds maximum allowed size of 10MB.');
  }

  if (isVideo && buffer.byteLength > MAX_VIDEO_BYTES) {
    throw new Error('Video exceeds maximum allowed size of 50MB.');
  }

  const resourceType: 'image' | 'video' = isVideo ? 'video' : 'image';

  if (isCloudinaryConfigured()) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'amar-vardan-magazine',
          resource_type: resourceType,
          transformation: isImage ? [{ quality: 'auto', fetch_format: 'auto' }] : undefined,
        },
        (error, result) => {
          if (error || !result) {
            return reject(error || new Error('Cloudinary upload failed'));
          }
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            resourceType,
            format: result.format,
            width: result.width,
            height: result.height,
            sizeBytes: result.bytes,
          });
        }
      );
      stream.end(buffer);
    });
  }

  // Local fallback storage in public/uploads for development when Cloudinary is not configured
  const ext = path.extname(originalFilename).toLowerCase() || (isVideo ? '.mp4' : '.jpg');
  const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  await fs.mkdir(uploadDir, { recursive: true });
  const filePath = path.join(uploadDir, safeName);
  await fs.writeFile(filePath, buffer);

  return {
    url: `/uploads/${safeName}`,
    publicId: `local/${safeName}`,
    resourceType,
    format: ext.replace('.', ''),
    sizeBytes: buffer.byteLength,
  };
}

export async function deleteMediaFile(publicId: string, resourceType: 'image' | 'video') {
  if (publicId.startsWith('local/')) {
    const filename = publicId.replace('local/', '');
    const safePath = path.join(process.cwd(), 'public', 'uploads', path.basename(filename));
    await fs.unlink(safePath).catch(() => {});
    return;
  }

  if (isCloudinaryConfigured()) {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  }
}
