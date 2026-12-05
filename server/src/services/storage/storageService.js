import fs from 'fs';
import path from 'path';
import cloudinary from '../../config/cloudinary.js';
import { isCloudinaryConfigured } from '../../config/env.js';

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

export function ensureUploadsDir() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  return UPLOADS_DIR;
}

export async function uploadImageFile(file) {
  if (!file) return null;

  if (isCloudinaryConfigured()) {
    try {
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'nagar-drishti/complaints',
            resource_type: 'image',
          },
          (error, res) => {
            if (error) reject(error);
            else resolve(res);
          }
        );
        stream.end(file.buffer);
      });
      return {
        url: result.secure_url,
        storage: 'cloudinary',
        publicId: result.public_id,
      };
    } catch (err) {
      // Fall back to local storage if Cloudinary upload fails in dev
      console.warn('Cloudinary upload failed, falling back to local storage:', err.message);
    }
  }

  ensureUploadsDir();
  const ext = path.extname(file.originalname || '.jpg').toLowerCase() || '.jpg';
  const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${safeExt}`;
  const targetPath = path.join(UPLOADS_DIR, filename);
  await fs.promises.writeFile(targetPath, file.buffer);

  return {
    url: `/uploads/${filename}`,
    storage: 'local',
    filename,
  };
}
