import { Router, Request, Response, NextFunction } from 'express'
import { requireRole } from '../middleware/authMiddleware'
import { PaymentService } from '../services/paymentService'
import { query } from '../config/database'

const router = Router()

// Require admin role for all admin routes
router.use(requireRole('admin'))

// Dashboard stats
router.get('/dashboard', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await query('SELECT COUNT(*) as count FROM users')
    const servers = await query('SELECT COUNT(*) as count FROM servers WHERE status = \'online\'')
    const payments = await query('SELECT SUM(amount) as total FROM payments WHERE status = \'approved\'')
    const pendingPayments = await query('SELECT COUNT(*) as count FROM payments WHERE status = \'pending\'')

    res.json({
      totalUsers: users.rows[0].count,
      activeServers: servers.rows[0].count,
      revenue: payments.rows[0].total || 0,
      pendingPayments: pendingPayments.rows[0].count
    })
  } catch (error) {
    next(error)
  }
})

// Get all users
router.get('/users', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 10
    const offset = (page - 1) * limit

    const result = await query(
      'SELECT id, email, name, role, created_at FROM users LIMIT $1 OFFSET $2',
      [limit, offset]
    )

    res.json(result.rows)
  } catch (error) {
    next(error)
  }
})

// Get all servers
router.get('/servers', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 10
    const offset = (page - 1) * limit

    const result = await query(
      `SELECT s.*, u.email as owner_email, u.name as owner_name
       FROM servers s
       JOIN users u ON s.user_id = u.id
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    )

    res.json(result.rows)
  } catch (error) {
    next(error)
  }
})

// Get all payments
router.get('/payments', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = req.query.status as string
    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 10
    const offset = (page - 1) * limit

    let sql = `SELECT p.*, u.email, u.name FROM payments p
               JOIN users u ON p.user_id = u.id`
    const params: any[] = []

    if (status) {
      sql += ` WHERE p.status = $1`
      params.push(status)
      sql += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`
      params.push(limit, offset)
    } else {
      sql += ` LIMIT $1 OFFSET $2`
      params.push(limit, offset)
    }

    const result = await query(sql, params)
    res.json(result.rows)
  } catch (error) {
    next(error)
  }
})

// Approve payment
router.post('/payments/:id/approve', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payment = await PaymentService.approvePayment(req.params.id)
    res.json(payment)
  } catch (error) {
    next(error)
  }
})

// Reject payment
router.post('/payments/:id/reject', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { reason } = req.body
    const payment = await PaymentService.rejectPayment(req.params.id, reason)
    res.json(payment)
  } catch (error) {
    next(error)
  }
})

// Get settings
router.get('/settings', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await query(`
      SELECT key, value FROM settings
    `)

    const settings: Record<string, string> = {}
    result.rows.forEach((row: any) => {
      settings[row.key] = row.value
    })

    res.json(settings)
  } catch (error) {
    next(error)
  }
})

// Update settings
router.put('/settings', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { siteName, faviconUrl, ownerUpiId, discordUrl } = req.body

    const updates = [
      { key: 'siteName', value: siteName },
      { key: 'faviconUrl', value: faviconUrl },
      { key: 'ownerUpiId', value: ownerUpiId },
      { key: 'discordUrl', value: discordUrl }
    ]

    for (const update of updates) {
      // Try to update first
      await query(
        `UPDATE settings SET value = ? WHERE key = ?`,
        [update.value, update.key]
      )
      // Check if it was updated, if not insert
      const checkResult = await query(`SELECT * FROM settings WHERE key = ?`, [update.key])
      if (checkResult.rows.length === 0) {
        await query(
          `INSERT INTO settings (key, value) VALUES (?, ?)`,
          [update.key, update.value]
        )
      }
    }

    res.json({ message: 'Settings updated' })
  } catch (error) {
    next(error)
  }
})

// Get plans
router.get('/plans', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await query('SELECT * FROM plans ORDER BY price ASC')
    res.json(result.rows)
  } catch (error) {
    next(error)
  }
})

// Create plan
router.post('/plans', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, price, players, storage, ram, cpu } = req.body

    const result = await query(
      `INSERT INTO plans (name, price, players, storage, ram, cpu)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, price, players, storage, ram, cpu]
    )

    res.status(201).json(result.rows[0])
  } catch (error) {
    next(error)
  }
})

// Update plan
router.put('/plans/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, price, players, storage, ram, cpu } = req.body

    const result = await query(
      `UPDATE plans SET name = $1, price = $2, players = $3, storage = $4, ram = $5, cpu = $6
       WHERE id = $7
       RETURNING *`,
      [name, price, players, storage, ram, cpu, req.params.id]
    )

    res.json(result.rows[0])
  } catch (error) {
    next(error)
  }
})

// Delete plan
router.delete('/plans/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await query('DELETE FROM plans WHERE id = $1', [req.params.id])
    res.json({ message: 'Plan deleted' })
  } catch (error) {
    next(error)
  }
})

export default router
