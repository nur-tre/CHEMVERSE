import multer from 'multer';
import { AppError } from '../utils/AppError.js';

const storage = multer.memoryStorage();
const image = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_r, file, cb) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) return cb(new AppError('Only JPG, PNG or WEBP images are allowed.', 400));
    cb(null, true);
  },
}).single('image');
export const uploadImage = (req, res, next) => image(req, res, (err) => (err ? next(err) : next()));
