import { query } from '../config/database'
import { paymentConfig } from '../config'
import logger from '../config/logger'

export interface Payment {
  id: string
  userId: string
  amount: number
  planId: string
  status: string
  utrNumber: string
  createdAt: string
  approvedAt?: string
}

export class PaymentService {
  static async initiatePayment(
    userId: string,
    amount: number,
    planId: string
  ): Promise<Payment> {
    const result = await query(
      `INSERT INTO payments (user_id, amount, plan_id, status)
       VALUES ($1, $2, $3, 'pending')
       RETURNING id, user_id, amount, plan_id, status, utr_number, created_at`,
      [userId, amount, planId]
    )

    logger.info(
      `Payment initiated: ${amount} for user ${userId}`
    )
    return result.rows[0]
  }

  static async submitPaymentProof(
    paymentId: string,
    userId: string,
    utrNumber: string,
    screenshotUrl: string
  ): Promise<Payment> {
    // Verify payment exists and belongs to user
    const paymentResult = await query(
      'SELECT * FROM payments WHERE id = $1 AND user_id = $2',
      [paymentId, userId]
    )

    if (paymentResult.rows.length === 0) {
      throw new Error('Payment not found')
    }

    // Update payment
    const result = await query(
      `UPDATE payments SET utr_number = $1, screenshot_url = $2
       WHERE id = $3
       RETURNING id, user_id, amount, plan_id, status, utr_number, created_at`,
      [utrNumber, screenshotUrl, paymentId]
    )

    logger.info(
      `Payment proof submitted: ${paymentId}`
    )
    return result.rows[0]
  }

  static async getPayments(userId: string): Promise<Payment[]> {
    const result = await query(
      'SELECT * FROM payments WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    )
    return result.rows
  }

  static async getPaymentStatus(
    paymentId: string,
    userId: string
  ): Promise<Payment> {
    const result = await query(
      'SELECT * FROM payments WHERE id = $1 AND user_id = $2',
      [paymentId, userId]
    )

    if (result.rows.length === 0) {
      throw new Error('Payment not found')
    }

    return result.rows[0]
  }

  static async approvePayment(
    paymentId: string
  ): Promise<Payment> {
    const result = await query(
      `UPDATE payments SET status = 'approved', approved_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING id, user_id, amount, plan_id, status, utr_number, created_at, approved_at`,
      [paymentId]
    )

    if (result.rows.length === 0) {
      throw new Error('Payment not found')
    }

    logger.info(`Payment approved: ${paymentId}`)
    return result.rows[0]
  }

  static async rejectPayment(
    paymentId: string,
    reason: string
  ): Promise<Payment> {
    const result = await query(
      `UPDATE payments SET status = 'rejected', rejection_reason = $1
       WHERE id = $2
       RETURNING id, user_id, amount, plan_id, status, utr_number, created_at`,
      [reason, paymentId]
    )

    if (result.rows.length === 0) {
      throw new Error('Payment not found')
    }

    logger.info(
      `Payment rejected: ${paymentId} - Reason: ${reason}`
    )
    return result.rows[0]
  }
}
