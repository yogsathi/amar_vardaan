import { v2 as cloudinary } from 'cloudinary';
import sharp from 'sharp';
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

  // Convert non-animated images to WebP automatically
  let finalBuffer = buffer;
  let finalFormat = path.extname(originalFilename).toLowerCase().replace('.', '') || 'bin';
  let width: number | undefined;
  let height: number | undefined;

  if (isImage && mimeType !== 'image/gif') {
    try {
      const converted = await sharp(buffer)
        .rotate()
        .resize({ width: 1600, withoutEnlargement: true })
        .webp({ quality: 78, effort: 4 })
        .toBuffer({ resolveWithObject: true });
      finalBuffer = converted.data;
      finalFormat = 'webp';
      width = converted.info.width;
      height = converted.info.height;
    } catch (err) {
      console.warn('[WebP Conversion Fallback]', err);
    }
  }

  if (isCloudinaryConfigured()) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'amar-vardan-magazine',
          resource_type: resourceType,
          ...(isImage ? { format: 'webp', transformation: [{ quality: 'auto' }] } : {}),
        },
        (error, result) => {
          if (error || !result) {
            return reject(error || new Error('Cloudinary upload failed'));
          }
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            resourceType,
            format: result.format || finalFormat,
            width: result.width || width,
            height: result.height || height,
            sizeBytes: result.bytes,
          });
        }
      );
      stream.end(finalBuffer);
    });
  }

  // Local fallback storage in public/uploads
  const ext = isVideo
    ? path.extname(originalFilename).toLowerCase() || '.mp4'
    : `.${finalFormat}`;
  const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  await fs.mkdir(uploadDir, { recursive: true });
  const filePath = path.join(uploadDir, safeName);
  await fs.writeFile(filePath, finalBuffer);

  return {
    url: `/uploads/${safeName}`,
    publicId: `local/${safeName}`,
    resourceType,
    format: finalFormat,
    width,
    height,
    sizeBytes: finalBuffer.byteLength,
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

export async function uploadPdfFile(
  buffer: Buffer,
  mimeType: string,
  originalFilename: string
): Promise<{ url: string; publicId: string; sizeBytes: number }> {
  if (mimeType !== 'application/pdf' && !originalFilename.toLowerCase().endsWith('.pdf')) {
    throw new Error('Only PDF files are allowed.');
  }
  if (buffer.byteLength > 50 * 1024 * 1024) {
    throw new Error('PDF exceeds maximum allowed size of 50MB.');
  }

  if (isCloudinaryConfigured()) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'amar-vardan-epaper',
          resource_type: 'raw',
          format: 'pdf',
        },
        (error, result) => {
          if (error || !result) {
            return reject(error || new Error('Cloudinary PDF upload failed'));
          }
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            sizeBytes: result.bytes,
          });
        }
      );
      stream.end(buffer);
    });
  }

  const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.pdf`;
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'epaper');
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, safeName), buffer);

  return {
    url: `/uploads/epaper/${safeName}`,
    publicId: `local/epaper/${safeName}`,
    sizeBytes: buffer.byteLength,
  };
}
