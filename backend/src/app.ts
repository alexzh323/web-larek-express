import express, { Request, Response, NextFunction } from 'express'
import path from 'path';
import cors from 'cors'
import mongoose from 'mongoose'
import { PORT, DB_ADDRESS } from './config';
import productRouter from './routes/product'
import orderRouter from './routes/order'
import { errorHandler } from './middlewares/error-handler';
import NotFoundError from './errors/not-found-error';
import { errors } from 'celebrate';
import { requestLogger, errorLogger } from './middlewares/logger';

const app = express();

mongoose.connect(DB_ADDRESS);

app.use(cors());
app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')))

app.use(requestLogger)

app.use('/product', productRouter)
app.use('/order', orderRouter)

app.use('*', (_req: Request, _res: Response, next: NextFunction) => {
  next(new NotFoundError('Маршрут не найден'))
})

app.use(errorLogger)

app.use(errors())
app.use(errorHandler)

app.listen(PORT, ()=> console.log(`listening on port ${PORT}`));