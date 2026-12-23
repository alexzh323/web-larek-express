import express, { Request, Response, NextFunction } from 'express'
import path from 'path';
import cors from 'cors'
import mongoose from 'mongoose'
import { errors } from 'celebrate';
import cookieParser from 'cookie-parser';

import { PORT, DB_ADDRESS, ORIGIN_ALLOW } from './config';

import productRouter from './routes/product'
import orderRouter from './routes/order'
import authRouter from './routes/auth'
import uploadRouter from './routes/upload'

import { errorHandler } from './middlewares/error-handler';
import NotFoundError from './errors/not-found-error';
import { requestLogger, errorLogger } from './middlewares/logger';


const app = express();

mongoose.connect(DB_ADDRESS);

app.use(cors({ origin: ORIGIN_ALLOW, credentials: true }));
app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')))

app.use(requestLogger)

app.use(cookieParser())

app.use('/product', productRouter)
app.use('/order', orderRouter)
app.use('/auth', authRouter)
app.use('/upload', uploadRouter)

app.use('*', (_req: Request, _res: Response, next: NextFunction) => {
  next(new NotFoundError('Маршрут не найден'))
})

app.use(errorLogger)

app.use(errors())
app.use(errorHandler)

app.listen(PORT, ()=> console.log(`listening on port ${PORT}`));