import 'dotenv/config'
import { initializeDatabase, query } from './config/database'
import bcrypt from 'bcryptjs'
import { v4 as uuidv4 } from 'uuid'
import logger from './config/logger'

async function seedDatabase() {
  try {
    await initializeDatabase()
    
    // Create admin user
    const adminId = uuidv4()
    const email = 'admin@astranodes.cloud'
    const password = 'admin@123'
    const name = 'admin'
    
    // Check if admin already exists
    const existing = await query('SELECT * FROM users WHERE email = ?', [email])
    if (existing.rows.length > 0) {
      logger.info('Admin user already exists')
      process.exit(0)
    }
    
    // Hash password
    const passwordHash = await bcrypt.hash(password, 10)
    
    // Insert admin user
    await query(
      'INSERT INTO users (id, email, name, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [adminId, email, name, passwordHash, 'admin']
    )
    
    logger.info('✓ Admin user created successfully!')
    logger.info(`  Email: ${email}`)
    logger.info(`  Password: ${password}`)
    logger.info(`  ID: ${adminId}`)
    
    process.exit(0)
  } catch (error) {
    logger.error('Seed error:', error)
    process.exit(1)
  }
}

seedDatabase()
