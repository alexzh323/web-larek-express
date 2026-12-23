import { Request, Response, NextFunction } from "express"
import {Error as MongooseError} from "mongoose"
import jwt, { SignOptions } from "jsonwebtoken"
import bcrypt from 'bcryptjs'
import validator from 'validator'
import NotFoundError from "../errors/not-found-error"
import BadRequestError from "../errors/bad-request-error"
import UserModel from '../models/user'
import { AUTH_ACCESS_TOKEN_SECRET, AUTH_REFRESH_TOKEN_SECRET, AUTH_ACCESS_TOKEN_EXPIRY, AUTH_REFRESH_TOKEN_EXPIRY } from "../config"
import UnauthorizedError from "../errors/unauthorized-error"
import ConflictError from "../errors/conflict-error"

export const getCurrentUser = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = res.locals.user._id;
    const user = await UserModel.findById(userId);
    if(!user) {return next (new NotFoundError('Пользователь не найден'))}
    return res.status(200).send({
      user: 
        {name: user.name, email: user.email},
      success: true
  })
  }
  catch(err) {
    if(err instanceof MongooseError.CastError){
      return next(new BadRequestError('Некорректный идентификатор пользователя'))
    };
    return next (err);
  }
}

export const login = async (req: Request, res: Response, next: NextFunction) => {
  const {email, password} = req.body;
  try{
    const user = await UserModel.findOne({email}).select('+password +tokens')
    if(!user) return next (new UnauthorizedError('Неверное имя пользователя или пароль'))

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if(!isPasswordValid) return next (new UnauthorizedError('Неверное имя пользователя или пароль'))

    const accessToken = jwt.sign({_id: user.id}, AUTH_ACCESS_TOKEN_SECRET, {expiresIn: AUTH_ACCESS_TOKEN_EXPIRY as SignOptions['expiresIn']})
    const refreshToken = jwt.sign({_id: user.id}, AUTH_REFRESH_TOKEN_SECRET, {expiresIn: AUTH_REFRESH_TOKEN_EXPIRY as SignOptions['expiresIn']})

    user.tokens.push({ token: refreshToken });
    await user.save();

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 60 * 60 * 24 * 7 * 1000,
      path: '/'
    })
    return res.status(200).send({
      user: {
        email: user.email,
        name: user.name,
      },
      success: true,
      accessToken
    })
  }
  catch(err){ return next(err)}
}

export const register = async (req: Request, res: Response, next: NextFunction) => {
  const {name, email, password} = req.body;

  try {
    if(typeof email !== 'string' || !validator.isEmail(email)){
      return next(new BadRequestError('Некорректный email'))
    }
    if(typeof password !== 'string' || password.length < 6) {
      return next(new BadRequestError('Некорректный пароль'))
    }
    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await UserModel.create({
      name,
      email,
      password: hashedPassword
    })

    const accessToken = jwt.sign({_id: user.id}, AUTH_ACCESS_TOKEN_SECRET, {expiresIn: AUTH_ACCESS_TOKEN_EXPIRY as SignOptions['expiresIn']})
    const refreshToken = jwt.sign({_id: user.id}, AUTH_REFRESH_TOKEN_SECRET, {expiresIn: AUTH_REFRESH_TOKEN_EXPIRY as SignOptions['expiresIn']})

    user.tokens.push({ token: refreshToken });
    await user.save();

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 60 * 60 * 24 * 7 * 1000,
      path: '/'
    })

    return res.status(201).send({
      user: {
        email: user.email,
        name: user.name
      },
      success: true,
      accessToken
    })

  }
  catch(err) {
    if(err instanceof Error && err.message.includes('E11000')) {
      return next(new ConflictError('Пользователь с таким email уже существует'))
    }
    if(err instanceof MongooseError.ValidationError) {
      return next(new BadRequestError(err.message))
    }
    return next(err);
  }
}

export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {refreshToken} = req.cookies;
    
    let payload
    try {
      payload = jwt.verify(refreshToken, AUTH_REFRESH_TOKEN_SECRET);
    } 
    catch (_err) {
      return next(new UnauthorizedError('Невалидный refresh-токен'));
    }

    if (typeof payload === 'string' || typeof payload._id !== 'string') {
      return next(new UnauthorizedError('Невалидный refresh-токен'));
    }

    const user = await UserModel.findById(payload._id).select('+tokens');
    
    if(!user) {
      return next (new NotFoundError('Пользователь не найден'))
    }
    user.tokens = user.tokens.filter((item) => item.token !== refreshToken)
    await user.save();

    res.clearCookie('refreshToken', {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      path: '/',
    });

    return res.status(200).send({ success: true });
  }
  catch(err) {
    if(err instanceof MongooseError.CastError){
      return next(new BadRequestError('Некорректный идентификатор пользователя'))
    };
    return next (err);
  }
}

export const refreshAccessToken = async (req: Request, res: Response, next: NextFunction) => {
  try{
    const {refreshToken} = req.cookies;
    if (!refreshToken || typeof refreshToken !== 'string') {
      return next(new UnauthorizedError('Невалидный refresh-токен'));
    }

    let payload
    try {
      payload = jwt.verify(refreshToken, AUTH_REFRESH_TOKEN_SECRET);
    } 
    catch (_err) {
      return next(new UnauthorizedError('Невалидный refresh-токен'));
    }

    if (typeof payload === 'string' || typeof payload._id !== 'string') {
      return next(new UnauthorizedError('Невалидный refresh-токен'));
    }

    const user = await UserModel.findById(payload._id).select('+tokens');

    if (!user) {
      return next(new UnauthorizedError('Невалидный refresh-токен'));
    }

    const hasToken = user.tokens.some((item) => item.token === refreshToken);
    if (!hasToken) {
      return next(new UnauthorizedError('Невалидный refresh-токен'));
    }

    const accessToken = jwt.sign({_id: user.id}, AUTH_ACCESS_TOKEN_SECRET, {expiresIn: AUTH_ACCESS_TOKEN_EXPIRY as SignOptions['expiresIn']})
    const newRefreshToken = jwt.sign({_id: user.id}, AUTH_REFRESH_TOKEN_SECRET, {expiresIn: AUTH_REFRESH_TOKEN_EXPIRY as SignOptions['expiresIn']})

    user.tokens = user.tokens.filter((item) => item.token !== refreshToken)
    user.tokens.push({token: newRefreshToken})
    await user.save();

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 60 * 60 * 24 * 7 * 1000,
      path: '/'
    })

    return res.status(200).send({
      user: {
        name: user.name,
        email: user.email
      },
      success: true,
      accessToken
    })

  }
  catch(err) { return next(err)}
}