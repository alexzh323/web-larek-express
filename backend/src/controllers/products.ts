import { Request, Response, NextFunction } from "express"
import {Error as MongooseError} from 'mongoose'
import productModel from '../models/product'
import BadRequestError from "../errors/bad-request-error"
import ConflictError from "../errors/conflict-error"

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