import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { v4 as uuidv4 } from 'uuid'
import { query } from '../config/database'
import { securityConfig } from '../config'
import logger from '../config/logger'

export interface User {
  id: string
  email: string
  name: string
  role: 'customer' | 'admin'
  created_at?: string
}

export class AuthService {
  static async signup(
    email: string,
    name: string,
    password: string
  ): Promise<{ user: User; token: string }> {
    // Check if user exists
    const existingUser = await query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    )

    if (existingUser.rows.length > 0) {
      throw new Error('User already exists')
    }

    // Hash password
    const passwordHash = await bcrypt.hash(
      password,
      securityConfig.bcryptRounds
    )

    // Create user with UUID
    const userId = uuidv4()
    await query(
      'INSERT INTO users (id, email, name, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [userId, email, name, passwordHash, 'customer']
    )

    const user: User = {
      id: userId,
      email,
      name,
      role: 'customer'
    }

    // Generate token
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      securityConfig.jwtSecret,
      { expiresIn: securityConfig.jwtExpiry }
    )

    logger.info(`User signed up: ${email}`)

    return { user, token }
  }

  static async login(
    email: string,
    password: string
  ): Promise<{ user: User; token: string }> {
    // Find user
    const result = await query('SELECT * FROM users WHERE email = ?', [email])

    if (result.rows.length === 0) {
      throw new Error('Invalid credentials')
    }

    const user = result.rows[0]

    // Compare passwords
    const isPasswordValid = await bcrypt.compare(password, user.password_hash)

    if (!isPasswordValid) {
      throw new Error('Invalid credentials')
    }

    // Generate token
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      securityConfig.jwtSecret,
      { expiresIn: securityConfig.jwtExpiry }
    )

    logger.info(`User logged in: ${email}`)

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.created_at
      },
      token
    }
  }

  static async getProfile(userId: string): Promise<User> {
    const result = await query(
      'SELECT id, email, name, role, created_at FROM users WHERE id = ?',
      [userId]
    )

    if (result.rows.length === 0) {
      throw new Error('User not found')
    }

    return result.rows[0]
  }
}
