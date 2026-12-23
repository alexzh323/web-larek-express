import crypto from 'crypto'
import fs from 'fs'
import multer from 'multer'
import path from 'path'
import { Request } from 'express'

import BadRequestError from '../errors/bad-request-error'
import { UPLOAD_PATH_TEMP } from '../config'

const fileMiddleware = multer({
  storage: multer.diskStorage({
    destination: (_req: Request, _file: Express.Multer.File, callback) => {
      const tempDir = path.join(__dirname, '..', 'public', UPLOAD_PATH_TEMP);
      fs.mkdirSync(tempDir, {recursive: true});
      callback(null, tempDir);
    },
    filename: (_req: Request, file: Express.Multer.File, callback) => {
      const uniqueName = `${crypto.randomUUID()}${path.extname(file.originalname)}`;
      callback(null, uniqueName)
    }
  }),
  fileFilter: (_req: Request, file: Express.Multer.File, callback) => {
    const ALLOWED_TYPES = [
      'image/png',
      'image/jpg',
      'image/jpeg',
      'image/gif',
      'image/svg+xml',
      'image/webp',
    ];

    if(!ALLOWED_TYPES.includes(file.mimetype)) {
      return callback(new BadRequestError('Можно загружать только изображения'))
    };
    return callback(null, true);
  },
  limits: {
    fileSize: 5 * 1024 * 1024
  }
})

export default fileMiddleware;