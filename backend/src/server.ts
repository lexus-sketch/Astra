import 'dotenv/config'
import express, { Express, Request, Response, NextFunction } from 'express'
import cors from 'cors'
import http from 'http'
import { Server as SocketIOServer } from 'socket.io'
import logger from './config/logger'
import { initializeDatabase } from './config/database'
import { errorHandler } from './middleware/errorHandler'
import { authMiddleware } from './middleware/authMiddleware'
import { rateLimiter } from './middleware/rateLimiter'

// Routes
import authRoutes from './routes/auth'
import serverRoutes from './routes/servers'
import paymentRoutes from './routes/payments'
import adminRoutes from './routes/admin'

const app: Express = express()
const server = http.createServer(app)
const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
})

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(rateLimiter)

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/servers', authMiddleware, serverRoutes)
app.use('/api/payments', authMiddleware, paymentRoutes)
app.use('/api/admin', authMiddleware, adminRoutes)

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ message: 'Route not found' })
})

// Error handler
app.use(errorHandler)

// WebSocket setup
io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`)

  socket.on('join-console', (serverId: string) => {
    socket.join(`console-${serverId}`)
    logger.info(`Client joined console room: ${serverId}`)
  })

  socket.on('console-command', async (data: { serverId: string; command: string }) => {
    logger.info(`Command: ${data.command} on server: ${data.serverId}`)
    // Process command via Pterodactyl API
    io.to(`console-${data.serverId}`).emit('console-output', {
      timestamp: Date.now(),
      message: `Command executed: ${data.command}`,
      level: 'info'
    })
  })

  socket.on('disconnect', () => {
    logger.info(`Client disconnected: ${socket.id}`)
  })
})

// Start server
const PORT = process.env.PORT || 3000

async function startServer() {
  try {
    await initializeDatabase()
    server.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`)
    })
  } catch (error) {
    logger.error('Failed to start server:', error)
    process.exit(1)
  }
}

startServer()

export { app, server, io }
