function normalizeSiteUrl(raw?: string): string {
  const val = (raw || 'http://localhost:3000').trim().replace(/\/$/, '');
  if (val.startsWith('http://') || val.startsWith('https://')) return val;
  return `https://${val}`;
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  SITE_URL: normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  SITE_NAME: process.env.NEXT_PUBLIC_SITE_NAME || 'Amar Vardan Magazine',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/amar_vardan_magazine',
  JWT_SECRET:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production'
      ? ''
      : 'dev_only_jwt_secret_change_in_production_64_chars_minimum_length'),
  JWT_REFRESH_SECRET:
    process.env.JWT_REFRESH_SECRET ||
    (process.env.NODE_ENV === 'production'
      ? ''
      : 'dev_only_refresh_secret_change_in_production_64_chars_minimum'),
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',
  SMTP_HOST: process.env.SMTP_HOST || '',
  SMTP_PORT: Number(process.env.SMTP_PORT || 587),
  SMTP_SECURE: process.env.SMTP_SECURE === 'true',
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  SMTP_FROM: process.env.SMTP_FROM || 'Amar Vardan Magazine <amarvardanmagazine@gmail.com>',
  GA_MEASUREMENT_ID: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '',
  GSC_VERIFICATION: process.env.NEXT_PUBLIC_GSC_VERIFICATION || '',
};

export function assertProductionSecrets() {
  if (env.NODE_ENV === 'production') {
    if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) {
      throw new Error('FATAL: JWT_SECRET must be set and at least 32 characters in production.');
    }
    if (!env.JWT_REFRESH_SECRET || env.JWT_REFRESH_SECRET.length < 32) {
      throw new Error(
        'FATAL: JWT_REFRESH_SECRET must be set and at least 32 characters in production.'
      );
    }
  }
}
