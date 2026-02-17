import { Router, Request, Response, NextFunction } from 'express'
import { PaymentService } from '../services/paymentService'
import { paymentLimiter } from '../middleware/rateLimiter'
import { publicAPI } from '../config/index'

const router = Router()

// Initiate payment
router.post('/initiate', paymentLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const { planId, amount } = req.body

    if (!planId || !amount) {
      return res.status(400).json({ message: 'Missing required fields' })
    }

    const payment = await PaymentService.initiatePayment(req.userId, amount, planId)
    res.status(201).json(payment)
  } catch (error) {
    next(error)
  }
})

// Submit payment proof
router.post('/:id/submit', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const { utrNumber, screenshot } = req.body

    if (!utrNumber) {
      return res.status(400).json({ message: 'UTR number required' })
    }

    const payment = await PaymentService.submitPaymentProof(
      req.params.id,
      req.userId,
      utrNumber,
      screenshot || ''
    )

    res.json(payment)
  } catch (error) {
    next(error)
  }
})

// Get payments
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const payments = await PaymentService.getPayments(req.userId)
    res.json(payments)
  } catch (error) {
    next(error)
  }
})

// Get payment status
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const payment = await PaymentService.getPaymentStatus(req.params.id, req.userId)
    res.json(payment)
  } catch (error) {
    next(error)
  }
})

export default router
