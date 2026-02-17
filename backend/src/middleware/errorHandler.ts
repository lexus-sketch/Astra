import { Request, Response, NextFunction } from 'express'
import logger from '../config/logger'

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  logger.error('Error:', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method
  })

  const status = err.status || 500
  const message = err.message || 'Internal server error'

  res.status(status).json({
    error: {
      status,
      message
    }
  })
}

export class AppError extends Error {
  constructor(
    public message: string,
    public status: number = 500
  ) {
    super(message)
    Error.captureStackTrace(this, this.constructor)
  }
}
