import { Request, Response, NextFunction } from "express"
import validator from 'validator';
import crypto from 'crypto'
import productModel from '../models/product'
import BadRequestError from "../errors/bad-request-error";
import {Error as MongooseError} from 'mongoose'

enum PaymentType {
      Card = 'card',
      Online = 'online',
    }

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try{
    const {payment, email, phone, address, total, items} = req.body;

    const validation = async () => {

      if (!payment || !Object.values(PaymentType).includes(payment)) return false;
      if (typeof email !== 'string' || !email || !validator.isEmail(email)) return false
      if (typeof phone !== 'string' || !phone.trim()) return false;
      if (typeof address!== 'string' || !address.trim()) return false;
      if (typeof total !== 'number' || Number.isNaN(total)) return false;
      if (!Array.isArray(items) || items.length === 0) return false;
    
      const products = await productModel.find({_id: {$in: items}})

      if (items.length !== products.length) return false

      let calculatedTotal = 0;
      for(const product of products) {
        if (product.price === null) return false;
        calculatedTotal += product.price
      }
      if (calculatedTotal !== total) return false;

      return true;
    }

    const isValid = await validation();
    if (!isValid) {
      return next(new BadRequestError('Некорректные данные при создании заказа'));
    }
    
    const id = crypto.randomUUID();
    return(res.status(200).send({id, total}));
  
  }
  catch(err) {
    if(err instanceof MongooseError.ValidationError || err instanceof MongooseError.CastError) {
      return next(new BadRequestError(err.message))
    }
    return next(err)
  };
}