import { Request, Response, NextFunction } from "express"
import {Error as MongooseError} from 'mongoose'
import path from 'path'
import productModel from '../models/product'
import BadRequestError from "../errors/bad-request-error"
import ConflictError from "../errors/conflict-error"
import movingFile from '../utils/movingFile'
import { UPLOAD_PATH_TEMP, UPLOAD_PATH } from "../config"
import NotFoundError from "../errors/not-found-error"

export const getProducts = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const products = await productModel.find({})
    return res.status(200).send({items: products, total: products.length});
  }
  catch(err) {return next(err)}
  
}

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  const {description, image, title, category, price} = req.body
  try {
    if(image?.fileName) {
      const from = path.join(__dirname, '..', 'public', UPLOAD_PATH_TEMP);
      const to = path.join(__dirname, '..', 'public', UPLOAD_PATH);
      await movingFile(image.fileName, from, to);
    }
    const newProduct = await productModel.create({
      description,
      image,
      title,
      category,
      price
    })
    return res.status(201).send(newProduct)
  }
  catch(err) {
    if(err instanceof MongooseError.ValidationError) {
      return next(new BadRequestError(err.message))
    }
    if(err instanceof Error && err.message.includes(('E11000'))) {
      return next(new ConflictError("Товар с таким названием уже существует"))
    }
    return next(err);
  }
}

export const updateProduct = async (req: Request, res: Response, next: NextFunction) => {
  const { productId } = req.params;
  const { description, image, title,category, price } = req.body;
  try{
    if(image?.fileName) {
      const from = path.join(__dirname, '..', 'public', UPLOAD_PATH_TEMP);
      const to = path.join(__dirname, '..', 'public', UPLOAD_PATH);
      await movingFile(image.fileName, from, to);
    };

    const updateData: Record<string, unknown> = {};
    if (description !== undefined) updateData.description = description;
    if (image !== undefined) updateData.image = image;
    if (title !== undefined) updateData.title = title;
    if (category !== undefined) updateData.category = category;
    if (price !== undefined) updateData.price = price;

    const productToUpdate = await productModel.findByIdAndUpdate(
      productId,
      {$set: updateData},
      { new: true, runValidators: true }
    )
    if(!productToUpdate) {return next(new NotFoundError('Товар не найден'))};
    return res.status(200).send(productToUpdate)
  }
  catch(err){
    if(err instanceof MongooseError.CastError) {
      return next(new BadRequestError(err.message))
    }
    if(err instanceof MongooseError.ValidationError) {
      return next(new BadRequestError(err.message))
    }
    if(err instanceof Error && err.message.includes(('E11000'))) {
      return next(new ConflictError("Товар с таким названием уже существует"))
    }
    return next(err);
  }
}

export const deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
  const { productId } = req.params;
  try {
    const deletedProduct = await productModel.findByIdAndDelete(productId);
    if(!deletedProduct) {return next(new NotFoundError('Товар не найден'))};
    return res.status(200).send(deletedProduct);
  }
  catch(err) {
    if(err instanceof MongooseError.CastError) {
      return next(new BadRequestError(err.message));
    }
    return next(err);
  }
}