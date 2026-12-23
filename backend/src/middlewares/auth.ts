import jwt from 'jsonwebtoken'
import { Response, Request, NextFunction } from 'express'
import UnauthorizedError from '../errors/unauthorized-error';
import { AUTH_ACCESS_TOKEN_SECRET } from '../config'

export default (req: Request, res: Response, next: NextFunction) => {
  const {authorization } = req.headers;
  if(!authorization  || !authorization .startsWith('Bearer ')) {
    return next(new UnauthorizedError('Необходима авторизация'))
  }

  const token = authorization.replace('Bearer ', '');
  let payload;

  try {
    payload = jwt.verify(token, AUTH_ACCESS_TOKEN_SECRET);
  }
  catch(_err) {
    return next(new UnauthorizedError('Необходима авторизация'))
  }

  res.locals.user = payload;

  return next();
}