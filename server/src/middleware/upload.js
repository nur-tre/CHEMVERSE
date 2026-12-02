import multer from 'multer';
import { AppError } from '../utils/AppError.js';

const ALLOWED_IMAGES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic'];
const ALLOWED_AUDIO = ['audio/webm', 'audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/ogg', 'audio/x-m4a'];

const storage = multer.memoryStorage();

export const uploadImage = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGES.includes(file.mimetype)) {
      return cb(new AppError('Only JPG, PNG, WEBP, GIF and HEIC images are allowed.', 400));
    }
    cb(null, true);
  },
}).single('image');

export const uploadAudio = multer({
  storage,
  limits: { fileSize: 12 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_AUDIO.includes(file.mimetype) && !file.mimetype.startsWith('audio/')) {
      return cb(new AppError('Only audio files are allowed.', 400));
    }
    cb(null, true);
  },
}).single('audio');

export const requireImage = (req, _res, next) => {
  if (!req.file) return next(new AppError('Please upload an image.', 400));
  next();
};

export const requireAudio = (req, _res, next) => {
  if (!req.file) return next(new AppError('Please upload an audio recording.', 400));
  next();
};
