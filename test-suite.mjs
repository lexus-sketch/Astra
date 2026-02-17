import axios from 'axios'
import { io } from 'socket.io-client'

const BASE_URL = 'http://localhost:3000'
const FRONTEND_URLS = ['http://localhost:5173', 'http://localhost:5174']

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
}

function log(type, message, data = '') {
  const timestamp = new Date().toLocaleTimeString()
  const icons = {
    pass: '✅',
    fail: '❌',
    skip: '⊘',
    info: 'ℹ️',
    test: '🧪',
    check: '✓'
  }
  
  const icon = icons[type] || '•'
  let color = colors.reset
  
  switch(type) {
    case 'pass': color = colors.green; break
    case 'fail': color = colors.red; break
    case 'skip': color = colors.yellow; break
    case 'test': color = colors.cyan; break
    default: color = colors.blue
  }
  
  console.log(`${color}[${timestamp}] ${icon} ${message}${colors.reset}`)
  if (data) {
    console.log(`   ${colors.cyan}→${colors.reset} ${data}`)
  }
}

async function runTests() {
  console.clear()
  console.log(`${colors.blue}${'═'.repeat(60)}${colors.reset}`)
  console.log(`${colors.blue}    ASTRA PLATFORM - REAL-TIME TEST SUITE${colors.reset}`)
  console.log(`${colors.blue}${'═'.repeat(60)}${colors.reset}\n`)

  let token = null
  let testsPassed = 0
  let testsFailed = 0

  // Test 1: Backend Health
  try {
    log('test', 'Testing Backend Health')
    const response = await axios.get(`${BASE_URL}/health`)
    log('pass', 'Backend is running', `Status: ${response.status}`)
    testsPassed++
  } catch (error) {
    log('fail', 'Backend not responding', `Error: ${error.message}`)
    testsFailed++
  }

  // Test 2: Admin Login
  try {
    log('test', 'Testing Admin Login')
    const response = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: 'admin@astra.local',
      password: 'Admin@123456'
    })
    token = response.data.token
    log('pass', 'Admin login successful', `Token: ${token.substring(0, 30)}...`)
    testsPassed++
  } catch (error) {
    log('fail', 'Admin login failed', `Error: ${error.response?.data?.message || error.message}`)
    testsFailed++
  }

  // Test 3: Get Profile
  if (token) {
    try {
      log('test', 'Testing Get User Profile')
      const response = await axios.get(`${BASE_URL}/api/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      log('pass', 'Profile retrieved', `User: ${response.data.name} (${response.data.email})`)
      testsPassed++
    } catch (error) {
      log('fail', 'Profile retrieval failed', error.message)
      testsFailed++
    }
  }

  // Test 4: Get Servers
  if (token) {
    try {
      log('test', 'Testing List Servers')
      const response = await axios.get(`${BASE_URL}/api/servers`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const serverCount = Array.isArray(response.data) ? response.data.length : 0
      log('pass', `Servers retrieved`, `Total: ${serverCount} servers`)
      testsPassed++
    } catch (error) {
      log('fail', 'Servers retrieval failed', error.message)
      testsFailed++
    }
  }

  // Test 5: WebSocket Connection
  try {
    log('test', 'Testing WebSocket Connection')
    const socket = io(BASE_URL, {
      auth: { token },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5
    })

    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        socket.disconnect()
        reject(new Error('Connection timeout'))
      }, 5000)

      socket.on('connect', () => {
        clearTimeout(timeout)
        log('pass', 'WebSocket connected', `Socket ID: ${socket.id}`)
        testsPassed++
        resolve()
      })

      socket.on('error', (error) => {
        clearTimeout(timeout)
        reject(error)
      })
    })

    socket.disconnect()
  } catch (error) {
    log('fail', 'WebSocket connection failed', error.message)
    testsFailed++
  }

  // Test 6: Admin Settings
  if (token) {
    try {
      log('test', 'Testing Admin Settings')
      const response = await axios.get(`${BASE_URL}/api/admin/settings`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const settingsCount = Object.keys(response.data).length
      log('pass', 'Admin settings retrieved', `Settings count: ${settingsCount}`)
      testsPassed++
    } catch (error) {
      log('fail', 'Admin settings retrieval failed', error.response?.data?.message || error.message)
      if (error.response?.status === 403) {
        log('info', 'Note:', 'This user might not have admin permissions')
      }
      testsFailed++
    }
  }

  // Test 7: Frontend Availability (try common dev ports)
  try {
    log('test', 'Testing Frontend Availability')
    let frontendAccessible = false
    for (const url of FRONTEND_URLS) {
      try {
        // Ask explicitly for HTML so Vite serves the index page (some dev servers
        // return 404 when Accept prefers JSON)
        await axios.get(url, { headers: { Accept: 'text/html' } })
        log('pass', 'Frontend is running', `React/Vite app is accessible at ${url}`)
        testsPassed++
        frontendAccessible = true
        break
      } catch (e) {
        log('info', `Frontend probe failed for ${url}`, e.message)
        // try next URL
      }
    }
    if (!frontendAccessible) {
      throw new Error('Frontend not accessible on known ports')
    }
  } catch (error) {
    log('fail', 'Frontend not available', error.message)
    testsFailed++
  }

  // Summary
  console.log(`\n${colors.blue}${'═'.repeat(60)}${colors.reset}`)
  console.log(`${colors.blue}    TEST SUMMARY${colors.reset}`)
  console.log(`${colors.blue}${'═'.repeat(60)}${colors.reset}\n`)

  console.log(`${colors.green}Passed: ${testsPassed}${colors.reset}`)
  console.log(`${colors.red}Failed: ${testsFailed}${colors.reset}`)
  console.log(`${colors.cyan}Total: ${testsPassed + testsFailed}${colors.reset}\n`)

  // Architecture Overview
  console.log(`${colors.blue}${'═'.repeat(60)}${colors.reset}`)
  console.log(`${colors.blue}    ARCHITECTURE OVERVIEW${colors.reset}`)
  console.log(`${colors.blue}${'═'.repeat(60)}${colors.reset}\n`)

  console.log(`${colors.cyan}Frontend${colors.reset}`)
  console.log(`  → http://localhost:5173 (React + Vite)`)
  console.log(`  → Handles UI, routing, state management\n`)

  console.log(`${colors.cyan}Backend${colors.reset}`)
  console.log(`  → http://localhost:3000 (Express + Node.js)`)
  console.log(`  → Handles API routes, authentication, WebSocket\n`)

  console.log(`${colors.cyan}Database${colors.reset}`)
  console.log(`  → SQLite (astra.db)`)
  console.log(`  → Stores users, servers, payments, settings\n`)

  console.log(`${colors.cyan}Pterodactyl Panel${colors.reset}`)
  console.log(`  → External service (hosted separately)`)
  console.log(`  → Connected via API key in backend/.env`)
  console.log(`  → Manages actual game servers\n`)

  console.log(`${colors.green}Data Flow:${colors.reset}`)
  console.log(`  1. Browser (5173) → Frontend UI`)
  console.log(`  2. Frontend → Backend API (3000)`)
  console.log(`  3. Backend ↔ Pterodactyl (configured URL)`)
  console.log(`  4. WebSocket → Real-time updates\n`)

  console.log(`${colors.cyan}Real-Time Features:${colors.reset}`)
  console.log(`  ✓ Console Output - Via WebSocket`)
  console.log(`  ✓ Server Stats - Polling every 2s`)
  console.log(`  ✓ Player Count - Real-time`)
  console.log(`  ✓ File Manager - On-demand`)
  console.log(`  ✓ Mod Installation - Instant\n`)

  if (testsFailed === 0) {
    console.log(`${colors.green}✅ All tests passed! System is ready to use.${colors.reset}\n`)
  } else {
    console.log(`${colors.yellow}⚠️  Some tests failed. Check configuration and logs.${colors.reset}\n`)
  }

  process.exit(testsFailed > 0 ? 1 : 0)
}

// Run tests
runTests().catch(error => {
  console.error('Test suite error:', error)
  process.exit(1)
})
