import multer from 'multer';
import { appError } from '../utils/appError.js';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const uploadSingleImage = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, 
  },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(new appError('Only jpeg, png, and Webp images are allowed', 400));
    }
    cb(null, true);
  },
}).single('image');