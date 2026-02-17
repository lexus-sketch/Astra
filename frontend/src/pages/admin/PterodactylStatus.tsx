import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function PterodactylStatus() {
  const navigate = useNavigate()
  const [connectionStatus, setConnectionStatus] = useState({
    connected: false,
    url: 'https://panel.example.com',
    apiKey: '••••••••••••••••••',
    configured: false,
    lastCheck: null as Date | null
  })

  useEffect(() => {
    // Simulate checking Pterodactyl connection
    setTimeout(() => {
      setConnectionStatus({
        connected: false,
        url: process.env.PTERODACTYL_URL || 'https://panel.example.com',
        apiKey: process.env.PTERODACTYL_API_KEY?.slice(0, 4) + '••••••••' || '••••••••••••••••••',
        configured: !!(process.env.PTERODACTYL_API_KEY),
        lastCheck: new Date()
      })
    }, 1000)
  }, [])

  return (
    <div className="min-h-screen p-6">
      <div className="ml-64">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/admin/settings')}
            className="text-blue-400 hover:text-blue-300 mb-2 text-sm flex items-center gap-1"
          >
            ← Back to Settings
          </button>
          <h1 className="text-4xl font-bold gradient-text mb-2">Pterodactyl Integration</h1>
          <p className="text-gray-400">Manage your Pterodactyl panel connection</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Connection Status Card */}
          <div className="md:col-span-2">
            <div className="card-glass border border-blue-500/20 rounded-xl overflow-hidden">
              <div className="p-6 border-b border-blue-500/20 bg-gradient-to-r from-blue-950/40 to-transparent">
                <h2 className="text-2xl font-bold flex items-center gap-3">
                  <span>🔗</span> Connection Status
                </h2>
              </div>

              <div className="p-8 space-y-6">
                {/* Status Indicator */}
                <div className="p-6 rounded-xl border-2 border-dashed border-red-500/50 bg-red-950/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400 mb-1">Current Status</p>
                      <p className="text-2xl font-bold flex items-center gap-2">
                        <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
                        {connectionStatus.configured ? 'Configured but Not Connected' : 'Not Configured'}
                      </p>
                    </div>
                    <div className="text-5xl">❌</div>
                  </div>
                </div>

                {/* Configuration Details */}
                <div className="space-y-4">
                  <h3 className="font-bold text-lg">Configuration Details</h3>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 bg-blue-950/20 border border-blue-500/20 rounded-lg">
                      <p className="text-xs text-gray-400 mb-2">Panel URL</p>
                      <p className="font-mono text-sm text-blue-300">{connectionStatus.url}</p>
                    </div>
                    <div className="p-4 bg-blue-950/20 border border-blue-500/20 rounded-lg">
                      <p className="text-xs text-gray-400 mb-2">API Key (Last 4 chars)</p>
                      <p className="font-mono text-sm text-blue-300">{connectionStatus.apiKey}</p>
                    </div>
                  </div>
                </div>

                {/* What's Missing */}
                {!connectionStatus.configured && (
                  <div className="p-6 bg-yellow-950/30 border border-yellow-500/30 rounded-xl">
                    <h4 className="font-bold text-yellow-300 mb-3 flex items-center gap-2">
                      <span>⚠️</span> Setup Required
                    </h4>
                    <p className="text-gray-300 text-sm mb-4">
                      To enable Pterodactyl integration, you need to configure the following environment variables in your backend:
                    </p>
                    <div className="bg-black/30 p-4 rounded-lg font-mono text-xs text-green-400 space-y-1">
                      <p>PTERODACTYL_URL=https://your-panel.com</p>
                      <p>PTERODACTYL_API_KEY=your_api_key_here</p>
                      <p>PTERODACTYL_NEST_ID=1</p>
                      <p>PTERODACTYL_EGG_ID=13</p>
                    </div>
                  </div>
                )}

                {/* Troubleshooting */}
                <div className="p-6 bg-blue-950/20 border border-blue-500/20 rounded-xl">
                  <h4 className="font-bold mb-3">🔧 Troubleshooting</h4>
                  <ul className="space-y-2 text-sm text-gray-300">
                    <li className="flex gap-2">
                      <span className="text-blue-400">•</span>
                      <span>Ensure your Pterodactyl panel API key has the correct permissions</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-blue-400">•</span>
                      <span>Check that the panel URL is accessible from your server</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-blue-400">•</span>
                      <span>Verify the Nest ID (usually 1 for Minecraft) matches your panel</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-blue-400">•</span>
                      <span>Confirm the Egg ID matches the game type (13 for Java Minecraft)</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Features & Info */}
          <div className="space-y-6">
            {/* Features */}
            <div className="card-glass border border-blue-500/20 rounded-xl p-6">
              <h3 className="font-bold text-lg mb-4">🌟 Features</h3>
              <ul className="space-y-3 text-sm text-gray-300">
                <li className="flex items-start gap-3">
                  <span className="text-blue-400 font-bold">✓</span>
                  <span>Automatic server creation</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-blue-400 font-bold">✓</span>
                  <span>Real-time console access</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-blue-400 font-bold">✓</span>
                  <span>Server resource management</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-blue-400 font-bold">✓</span>
                  <span>File manager integration</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-blue-400 font-bold">✓</span>
                  <span>Backup management</span>
                </li>
              </ul>
            </div>

            {/* Setup Steps */}
            <div className="card-glass border border-purple-500/20 rounded-xl p-6">
              <h3 className="font-bold text-lg mb-4">📋 Setup Steps</h3>
              <ol className="space-y-2 text-sm text-gray-300">
                <li className="flex gap-2">
                  <span className="text-purple-400 font-bold">1</span>
                  <span>Get Pterodactyl API key</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-purple-400 font-bold">2</span>
                  <span>Configure env variables</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-purple-400 font-bold">3</span>
                  <span>Restart backend server</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-purple-400 font-bold">4</span>
                  <span>Test connection</span>
                </li>
              </ol>
            </div>

            {/* Link to Docs */}
            <div className="card-glass border border-green-500/20 rounded-xl p-6 text-center">
              <p className="text-sm text-gray-400 mb-4">Need help setting up?</p>
              <a
                href="https://pterodactyl.io/panel/admin/#users"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-4 py-2 bg-green-600/20 border border-green-500/50 text-green-400 rounded-lg hover:bg-green-600/30 transition font-semibold text-sm"
              >
                📖 Pterodactyl Docs
              </a>
            </div>
          </div>
        </div>

        {/* Server Integration Timeline */}
        <div className="mt-12 card-glass border border-blue-500/20 rounded-xl p-8">
          <h3 className="text-2xl font-bold mb-8">📊 Server Integration Flow</h3>
          <div className="grid md:grid-cols-5 gap-4">
            {[
              { step: 1, title: 'User Creates Server', desc: 'Customer clicks "Create Server"', icon: '🖱️' },
              { step: 2, title: 'Payment Made', desc: 'UPI payment confirmed', icon: '💳' },
              { step: 3, title: 'Pterodactyl Setup', desc: 'Server created in panel', icon: '⚙️' },
              { step: 4, title: 'Resources Allocated', desc: 'CPU, RAM, Disk assigned', icon: '📦' },
              { step: 5, title: 'Server Ready', desc: 'Customer can manage', icon: '✅' }
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="flex items-center justify-center mb-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                    {item.step}
                  </div>
                </div>
                <p className="font-bold text-sm mb-1">{item.title}</p>
                <p className="text-xs text-gray-400">{item.desc}</p>
                <div className="text-2xl mt-2">{item.icon}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Database Schema Info */}
        <div className="mt-8 card-glass border border-blue-500/20 rounded-xl p-8">
          <h3 className="text-2xl font-bold mb-6">🗄️ Database Integration</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-blue-500/20">
                  <th className="px-4 py-3 text-left font-semibold text-gray-400">Column</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-400">Type</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-400">Purpose</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { col: 'pterodactyl_id', type: 'TEXT', purpose: 'Pterodactyl server ID reference' },
                  { col: 'external_id', type: 'TEXT', purpose: 'ASTRA-generated unique ID' },
                  { col: 'status', type: 'TEXT', purpose: 'online/offline/suspended' },
                  { col: 'port', type: 'INTEGER', purpose: 'Server game port (25565)' },
                  { col: 'memory', type: 'INTEGER', purpose: 'RAM allocation in MB' },
                  { col: 'disk', type: 'INTEGER', purpose: 'Storage allocation in MB' }
                ].map((row) => (
                  <tr key={row.col} className="border-b border-blue-500/10 hover:bg-blue-500/5 transition">
                    <td className="px-4 py-3 font-mono text-blue-300">{row.col}</td>
                    <td className="px-4 py-3 text-gray-400">{row.type}</td>
                    <td className="px-4 py-3 text-gray-400">{row.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
