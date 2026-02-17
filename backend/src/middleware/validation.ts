import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { AppError } from './errorHandler'

export function validateRequest(schema: z.ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const validated = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params
      })
      req.body = validated.body || req.body
      next()
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new AppError(error.errors[0].message, 400)
      }
      throw error
    }
  }
}
