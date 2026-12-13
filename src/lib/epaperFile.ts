import fs from 'fs/promises';
import path from 'path';
import { v2 as cloudinary } from 'cloudinary';
import { env } from './env';
import { isCloudinaryConfigured } from './cloudinary';

export async function loadEPaperPdfBuffer(doc: {
  publicId: string;
  pdfUrl: string;
}): Promise<Buffer> {
  if (doc.publicId.startsWith('local/epaper/')) {
    const filename = doc.publicId.replace('local/epaper/', '');
    const filePath = path.join(
      process.cwd(),
      'public',
      'uploads',
      'epaper',
      path.basename(filename)
    );
    return fs.readFile(filePath);
  }

  let pdfRes = await fetch(doc.pdfUrl);
  if (!pdfRes.ok && isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    const signedUrl = cloudinary.utils.private_download_url(doc.publicId, 'pdf', {
      resource_type: 'raw',
      type: 'upload',
    });
    pdfRes = await fetch(signedUrl);
  }

  if (!pdfRes.ok) {
    throw new Error(
      'PDF delivery blocked by Cloudinary security settings. Enable "Allow delivery of PDF and ZIP files" in Cloudinary Console -> Settings -> Security.'
    );
  }

  const arrayBuffer = await pdfRes.arrayBuffer();
  return Buffer.from(arrayBuffer);
}
