import axios from 'axios'
import { io } from 'socket.io-client'

const BASE = 'http://localhost:3000'

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function run() {
  console.log('Starting E2E flow script')

  // 1) Create test user
  const ts = Date.now()
  const email = `e2e+${ts}@astra.local`
  const password = 'Test@123456'
  const name = 'E2E Tester'

  try {
    console.log('Signing up user:', email)
    await axios.post(`${BASE}/api/auth/signup`, { email, name, password })
    console.log('Signup OK')
  } catch (e) {
    if (e.response) console.log('Signup response:', e.response.status, e.response.data)
    else console.log('Signup error:', e.message)
  }

  // 2) Login as user
  let userToken = null
  try {
    console.log('Logging in user')
    const r = await axios.post(`${BASE}/api/auth/login`, { email, password })
    userToken = r.data.token
    console.log('User logged in, token length:', userToken?.length || 0)
  } catch (e) {
    console.error('User login failed', e.response?.data || e.message)
    return
  }

  // 3) Initiate payment (mock)
  let paymentId = null
  try {
    console.log('Initiating payment (amount=1, planId=1)')
    const r = await axios.post(`${BASE}/api/payments/initiate`, { planId: 1, amount: 1 }, { headers: { Authorization: `Bearer ${userToken}` } })
    // Robustly extract payment id from possible response shapes
    paymentId = r.data?.id || r.data?.payment_id || r.data?.payment?.id || r.data?.rows?.[0]?.id || r.data?.data?.id
    console.log('Payment initiate response:', JSON.stringify(r.data))
    console.log('Payment initiated id:', paymentId)
  } catch (e) {
    console.error('Payment initiate failed', e.response?.data || e.message)
    return
  }

  // If the initiate response did not include an id, list payments and pick the latest pending one
  if (!paymentId) {
    try {
      console.log('Payment id missing from initiate response; fetching payments list')
      const pr = await axios.get(`${BASE}/api/payments`, { headers: { Authorization: `Bearer ${userToken}` } })
      const payments = Array.isArray(pr.data) ? pr.data : (pr.data.rows || [])
      const pending = payments.find(p => p.status === 'pending') || payments[0]
      paymentId = pending?.id || pending?.payment_id
      console.log('Selected payment id from list:', paymentId)
    } catch (e) {
      console.error('Failed to fetch payments for id fallback', e.response?.data || e.message)
      return
    }
  }

  // 4) Admin approve payment
  let adminToken = null
  try {
    console.log('Logging in as admin to approve payment')
    const r = await axios.post(`${BASE}/api/auth/login`, { email: 'admin@astra.local', password: 'Admin@123456' })
    adminToken = r.data.token
    console.log('Admin token obtained')

    console.log('Approving payment', paymentId)
    await axios.post(`${BASE}/api/admin/payments/${paymentId}/approve`, {}, { headers: { Authorization: `Bearer ${adminToken}` } })
    console.log('Payment approved')
  } catch (e) {
    console.error('Admin flow failed', e.response?.data || e.message)
    return
  }

  // 5) Create server as user
  let serverId = null
  try {
    console.log('Creating server for user')
    const serverPayload = {
      name: `e2e-server-${ts}`,
      gameType: 'minecraft',
      port: 25565,
      memory: 1024,
      storage: 10240,
      cpu: 1,
      version: '1.20.1'
    }

    const r = await axios.post(`${BASE}/api/servers`, serverPayload, { headers: { Authorization: `Bearer ${userToken}` } })
    serverId = r.data.id || r.data.id
    console.log('Server creation requested, id:', serverId)
  } catch (e) {
    console.error('Server create failed', e.response?.data || e.message)
    return
  }

  // 6) Poll for server listing
  try {
    console.log('Polling for servers...')
    for (let i = 0; i < 12; i++) {
      const r = await axios.get(`${BASE}/api/servers`, { headers: { Authorization: `Bearer ${userToken}` } })
      const servers = Array.isArray(r.data) ? r.data : []
      const found = servers.find(s => s.id == serverId || s.pterodactyl_id == serverId)
      if (found) {
        console.log('Server visible in list:', found)
        serverId = found.id
        break
      }
      await sleep(2000)
    }
  } catch (e) {
    console.error('Error polling servers', e.response?.data || e.message)
  }

  if (!serverId) {
    console.error('Server never appeared in list; aborting')
    return
  }

  // 7) Install a sample mod (will invoke PterodactylService.installModFromUrl)
  try {
    console.log('Searching Modrinth for "fabric-api" (example)')
    const r = await axios.get(`${BASE}/api/servers/${serverId}/mods/search/modrinth`, {
      params: { query: 'fabric-api', version: '1.20.1' },
      headers: { Authorization: `Bearer ${userToken}` }
    })

    const hits = r.data.mods || r.data.hits || []
    if (hits.length > 0) {
      const mod = hits[0]
      const modUrl = mod.url || mod.project_url || mod.project?.homepage || (mod.files && mod.files[0] && mod.files[0].url) || 'https://example.com/mod.jar'
      console.log('Found mod candidate, attempting install (modUrl may be placeholder):', modUrl)
      await axios.post(`${BASE}/api/servers/${serverId}/mods/install`, { modUrl, modName: mod.name || 'e2e-mod' }, { headers: { Authorization: `Bearer ${userToken}` } })
      console.log('Mod install requested')
    } else {
      console.log('No mods returned by Modrinth search; skipping install')
    }
  } catch (e) {
    console.error('Mod installation flow failed', e.response?.data || e.message)
  }

  // 8) Connect to WebSocket and send a console command
  try {
    console.log('Connecting to WebSocket to listen for console events')
    const socket = io(BASE, { auth: { token: userToken } })

    socket.on('connect', () => {
      console.log('Socket connected', socket.id)
    })

    socket.on('console-output', (data) => {
      console.log('Console output:', data)
    })

    await sleep(1000)
    console.log('Sending console command via API')
    await axios.post(`${BASE}/api/servers/${serverId}/console`, { command: 'say Hello from E2E' }, { headers: { Authorization: `Bearer ${userToken}` } })
    console.log('Console command sent')

    // wait a few seconds for events
    await sleep(5000)
    socket.disconnect()
  } catch (e) {
    console.error('Console flow failed', e.response?.data || e.message)
  }

  console.log('E2E flow script completed')
}

run().catch(err => { console.error('Unhandled error:', err); process.exit(1) })
