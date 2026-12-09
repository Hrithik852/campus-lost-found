import { Router } from 'express';
import { imagekit } from '../config/imagekit.js';
import { protect } from '../middlewares/auth.middleware.js';
import { uploadSingleImage } from '../middlewares/upload.middleware.js';
import { appError } from '../utils/appError.js';

const router = Router();

router.post('/image', protect, uploadSingleImage, async (req, res, next) => {
  try {
    if (!req.file) {
      throw new appError('Image file is required', 400);
    }

    const safeName = req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');

    const result = await imagekit.upload({
      file: req.file.buffer.toString('base64'),
      fileName: `${Date.now()}-${safeName}`,
      folder: '/campus-lost-found',
    });

    res.status(201).json({
      success: true,
      url: result.url,
      fileId: result.fileId,
    });
  } catch (err) {
    next(err);
  }
});

export default router;