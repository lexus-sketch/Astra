import { Router, Request, Response, NextFunction } from 'express'
import { AuthService } from '../services/authService'
import { loginLimiter } from '../middleware/rateLimiter'
import { authMiddleware } from '../middleware/authMiddleware'

const router = Router()

// Signup
router.post('/signup', loginLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, name, password } = req.body

    if (!email || !name || !password) {
      return res.status(400).json({ message: 'Missing required fields' })
    }

    const result = await AuthService.signup(email, name, password)
    res.status(201).json(result)
  } catch (error) {
    next(error)
  }
})

// Login
router.post('/login', loginLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'Missing email or password' })
    }

    const result = await AuthService.login(email, password)
    res.json(result)
  } catch (error) {
    next(error)
  }
})

// Get Profile
router.get('/profile', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const user = await AuthService.getProfile(req.userId)
    res.json(user)
  } catch (error) {
    next(error)
  }
})

// Logout
router.post('/logout', (req: Request, res: Response) => {
  res.json({ message: 'Logged out successfully' })
})

export default router
