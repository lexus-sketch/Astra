import { Request, Response, NextFunction } from 'express'

// Simple in-memory rate limiter
const requestCounts: { [key: string]: { count: number; resetTime: number } } = {}

const getClientIp = (req: Request): string => {
  return (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
    req.connection.remoteAddress ||
    'unknown'
}

const createRateLimiter = (windowMs: number, max: number) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // Disable rate limiting in development
    if (process.env.NODE_ENV === 'development') {
      return next()
    }

    const ip = getClientIp(req)
    const now = Date.now()

    if (!requestCounts[ip]) {
      requestCounts[ip] = { count: 1, resetTime: now + windowMs }
      return next()
    }

    if (now > requestCounts[ip].resetTime) {
      requestCounts[ip] = { count: 1, resetTime: now + windowMs }
      return next()
    }

    requestCounts[ip].count++

    if (requestCounts[ip].count > max) {
      res.set('RateLimit-Limit', max.toString())
      res.set('RateLimit-Remaining', '0')
      res.set('RateLimit-Reset', Math.ceil(requestCounts[ip].resetTime / 1000).toString())
      return res.status(429).json({
        message: 'Too many requests from this IP, please try again later.'
      })
    }

    res.set('RateLimit-Limit', max.toString())
    res.set('RateLimit-Remaining', Math.max(0, max - requestCounts[ip].count).toString())
    res.set('RateLimit-Reset', Math.ceil(requestCounts[ip].resetTime / 1000).toString())

    next()
  }
}

// Much more lenient limits for development/testing
// General: 1000 requests per 15 minutes (very relaxed)
export const rateLimiter = createRateLimiter(15 * 60 * 1000, 1000)

// Login: 100 attempts per 15 minutes (instead of 5)
export const loginLimiter = createRateLimiter(15 * 60 * 1000, 100)

// Payment: 50 per minute (instead of 5)
export const paymentLimiter = createRateLimiter(60 * 1000, 50)

