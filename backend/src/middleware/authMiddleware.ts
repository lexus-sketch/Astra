import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { securityConfig } from '../config'
import logger from '../config/logger'

declare global {
  namespace Express {
    interface Request {
      userId?: string
      userRole?: string
    }
  }
}

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')

    if (!token) {
      return res.status(401).json({ message: 'No token provided' })
    }

    const decoded = jwt.verify(token, securityConfig.jwtSecret) as {
      userId: string
      role: string
    }

    req.userId = decoded.userId
    req.userRole = decoded.role

    next()
  } catch (error) {
    logger.error('Auth error:', error)
    res.status(401).json({ message: 'Invalid token' })
  }
}

export function requireRole(role: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.userRole !== role) {
      return res
        .status(403)
        .json({ message: 'Insufficient permissions' })
    }
    next()
  }
}
