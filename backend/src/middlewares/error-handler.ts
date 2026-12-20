import { Response, Request, NextFunction, ErrorRequestHandler } from "express"

export const errorHandler: ErrorRequestHandler = (err, _req: Request, res: Response, _next: NextFunction) => {
  const {statusCode = 500, message} = err
  if (statusCode === 500) return res.status(500).send({message: 'На сервере произошла ошибка'})
  return res.status(statusCode).send({message: message})
}