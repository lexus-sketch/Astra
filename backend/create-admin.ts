import 'dotenv/config'
import { initializeDatabase, query } from './src/config/database'
import bcrypt from 'bcryptjs'
import { v4 as uuidv4 } from 'uuid'
import logger from './src/config/logger'

async function createAdminUser() {
  try {
    await initializeDatabase()
    
    const adminId = uuidv4()
    const email = 'admin@astra.local'
    const password = 'Admin@123456'
    const name = 'Admin'
    
    // Check if admin already exists
    const existing = await query('SELECT * FROM users WHERE email = ?', [email])
    if (existing.rows.length > 0) {
      logger.info('❌ Admin user already exists with this email')
      console.log('\n📧 Existing Admin Credentials:')
      console.log(`   Email: ${email}`)
      console.log(`   Password: Admin@123456\n`)
      process.exit(0)
    }
    
    // Hash password
    const passwordHash = await bcrypt.hash(password, 10)
    
    // Insert admin user
    await query(
      'INSERT INTO users (id, email, name, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [adminId, email, name, passwordHash, 'admin']
    )
    
    console.log('\n✅ Admin user created successfully!\n')
    console.log('📧 Admin Credentials:')
    console.log(`   Email: ${email}`)
    console.log(`   Password: ${password}`)
    console.log(`   User ID: ${adminId}`)
    console.log('\n🔗 Login URL: http://localhost:5173/login\n')
    
    process.exit(0)
  } catch (error) {
    logger.error('Error creating admin:', error)
    console.error('❌ Failed to create admin user')
    process.exit(1)
  }
}

createAdminUser()
