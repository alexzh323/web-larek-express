import { Request, Response, NextFunction } from "express";
import BadRequestError from "../errors/bad-request-error";
import { UPLOAD_PATH } from "../config";

export const uploadFile = (req: Request, res: Response, next: NextFunction) => {
  const {file} = req;
  if(!file) {
    return next(new BadRequestError('Файл не загружен'));
  };
  return res.status(201).send({
    fileName: `/${UPLOAD_PATH}/${file.filename}`,
    originalName: file.originalname 
  })
}