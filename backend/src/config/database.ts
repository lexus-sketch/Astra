import initSqlJs, { Database as SqlJsDatabase } from 'sql.js'
import fs from 'fs'
import path from 'path'
import logger from './logger'

let db: SqlJsDatabase | null = null
const dbPath = path.join(process.cwd(), 'astra.db')

export async function initializeDatabase() {
  try {
    // Initialize sql.js
    const SQL = await initSqlJs()
    
    // Load existing database or create new one
    if (fs.existsSync(dbPath)) {
      const fileBuffer = fs.readFileSync(dbPath)
      db = new SQL.Database(fileBuffer)
      logger.info(`Loaded existing SQLite database from ${dbPath}`)
    } else {
      db = new SQL.Database()
      logger.info(`Created new SQLite database`)
    }

    // Create tables
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        name TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'customer',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `)

    db.run(`
      CREATE TABLE IF NOT EXISTS servers (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        name TEXT NOT NULL,
        game_type TEXT NOT NULL,
        pterodactyl_id TEXT,
        status TEXT NOT NULL DEFAULT 'offline',
        ip_address TEXT,
        port INTEGER,
        version TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );
    `)

    db.run(`
      CREATE TABLE IF NOT EXISTS payments (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        amount REAL NOT NULL,
        plan_id TEXT,
        status TEXT NOT NULL DEFAULT 'pending',
        utr_number TEXT,
        screenshot_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        approved_at DATETIME,
        rejection_reason TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );
    `)

    db.run(`
      CREATE TABLE IF NOT EXISTS plans (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        players INTEGER NOT NULL,
        storage INTEGER NOT NULL,
        ram INTEGER NOT NULL,
        cpu INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `)

    db.run(`
      CREATE TABLE IF NOT EXISTS settings (
        id TEXT PRIMARY KEY,
        key TEXT UNIQUE NOT NULL,
        value TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `)

    saveDatabase()
    logger.info('Tables created successfully')
  } catch (error) {
    logger.error('Database initialization error:', error)
    process.exit(1)
  }
}

function getDatabase() {
  if (!db) {
    throw new Error('Database not initialized')
  }
  return db
}

function saveDatabase() {
  if (!db) return
  try {
    const data = db.export()
    const buffer = Buffer.from(data)
    fs.writeFileSync(dbPath, buffer)
  } catch (error) {
    logger.error('Error saving database:', error)
  }
}

export async function query(text: string, params?: Array<any>) {
  try {
    const database = getDatabase()
    
    if (text.trim().toUpperCase().startsWith('SELECT')) {
      const stmt = database.prepare(text)
      if (params) stmt.bind(params)
      const rows: any[] = []
      while (stmt.step()) {
        rows.push(stmt.getAsObject())
      }
      stmt.free()
      return { rows }
    } else if (text.trim().toUpperCase().startsWith('INSERT') || 
               text.trim().toUpperCase().startsWith('UPDATE') ||
               text.trim().toUpperCase().startsWith('DELETE')) {
      const stmt = database.prepare(text)
      if (params) stmt.bind(params)

      const rows: any[] = []
      // If the statement includes RETURNING, collect returned rows
      if (/RETURNING/i.test(text)) {
        while (stmt.step()) {
          rows.push(stmt.getAsObject())
        }
      } else {
        // execute once for statements without RETURNING
        stmt.step()
      }

      stmt.free()
      saveDatabase()
      return { rows }
    } else {
      database.run(text)
      saveDatabase()
      return { rows: [] }
    }
  } catch (error) {
    logger.error('Database query error:', error)
    throw error
  }
}
