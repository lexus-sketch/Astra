import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminAPI } from '@/api/client'

export default function AdminSettings() {
  const navigate = useNavigate()
  const [settings, setSettings] = useState<any>(null)
  const [plans, setPlans] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<'general' | 'plans' | 'integrations'>('general')
  const [newPlan, setNewPlan] = useState({
    name: '',
    price: '',
    players: '',
    storage: '',
    ram: '',
    cpu: ''
  })

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const settingsRes = await adminAPI.getSettings()
        setSettings(settingsRes.data)

        const plansRes = await adminAPI.getPlans()
        setPlans(plansRes.data)
      } catch (error) {
        console.error(error)
      }
    }
    fetchSettings()
  }, [])

  const handleSaveSettings = async () => {
    try {
      await adminAPI.updateSettings(settings)
      alert('Settings saved!')
    } catch (error) {
      console.error(error)
    }
  }

  const handleAddPlan = async () => {
    try {
      await adminAPI.createPlan(newPlan)
      setNewPlan({
        name: '',
        price: '',
        players: '',
        storage: '',
        ram: '',
        cpu: ''
      })
      // Refresh plans
      const res = await adminAPI.getPlans()
      setPlans(res.data)
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="min-h-screen p-6">
      <div className="ml-64">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">Admin Settings</h1>
          <p className="text-gray-400">Configure platform settings and integrations</p>
        </div>

        {/* Tab Navigation */}
        <div className="card-glass border border-blue-500/20 rounded-xl mb-8">
          <div className="flex border-b border-blue-500/20 bg-blue-950/20">
            {[
              { id: 'general', label: '⚙️ General', icon: '⚙️' },
              { id: 'plans', label: '📋 Plans', icon: '📋' },
              { id: 'integrations', label: '🔗 Integrations', icon: '🔗' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 px-6 py-4 font-semibold transition border-b-2 ${
                  activeTab === tab.id
                    ? 'text-blue-300 border-blue-500 bg-blue-950/30'
                    : 'text-gray-400 hover:text-gray-300 border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-8">
            {/* General Settings Tab */}
            {activeTab === 'general' && (
              <div className="max-w-3xl space-y-6">
                <h2 className="text-2xl font-bold">General Settings</h2>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-3">Site Name</label>
                    <input
                      type="text"
                      value={settings?.siteName || 'ASTRA'}
                      onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                      className="w-full px-4 py-3 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:bg-blue-950/60 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-3">Owner UPI ID</label>
                    <input
                      type="text"
                      value={settings?.ownerUpiId || 'owner@upi'}
                      onChange={(e) => setSettings({ ...settings, ownerUpiId: e.target.value })}
                      className="w-full px-4 py-3 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:bg-blue-950/60 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-3">Discord Server URL</label>
                    <input
                      type="url"
                      value={settings?.discordUrl || ''}
                      onChange={(e) => setSettings({ ...settings, discordUrl: e.target.value })}
                      className="w-full px-4 py-3 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:bg-blue-950/60 transition"
                      placeholder="https://discord.gg/..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-3">Favicon URL</label>
                    <input
                      type="url"
                      value={settings?.faviconUrl || ''}
                      onChange={(e) => setSettings({ ...settings, faviconUrl: e.target.value })}
                      className="w-full px-4 py-3 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:bg-blue-950/60 transition"
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <button
                  onClick={handleSaveSettings}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-semibold hover:shadow-neon-blue transition"
                >
                  Save Settings
                </button>
              </div>
            )}

            {/* Plans Tab */}
            {activeTab === 'plans' && (
              <div className="max-w-4xl space-y-8">
                <div>
                  <h2 className="text-2xl font-bold mb-6">Manage Hosting Plans</h2>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {plans.map((plan) => (
                        <div
                          key={plan.id}
                          className="border border-blue-500/20 rounded-lg p-4 hover:bg-blue-500/5 transition"
                        >
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <p className="font-bold">{plan.name}</p>
                              <p className="text-sm text-gray-400">₹{plan.price}/month</p>
                            </div>
                            <button className="text-red-400 hover:text-red-300 text-sm font-semibold">
                              Delete
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs text-gray-400">
                            <p>👥 {plan.players} players</p>
                            <p>💾 {plan.storage}GB storage</p>
                            <p>🧠 {plan.ram}GB RAM</p>
                            <p>⚙️ {plan.cpu}% CPU</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Add New Plan Form */}
                    <div className="card-glass border border-blue-500/20 p-6 rounded-xl h-fit">
                      <h3 className="font-bold text-lg mb-4">➕ Add New Plan</h3>
                      <div className="space-y-3">
                        <input
                          type="text"
                          placeholder="Plan Name (e.g., Starter)"
                          value={newPlan.name}
                          onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
                          className="w-full px-3 py-2 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition text-sm"
                        />
                        <input
                          type="number"
                          placeholder="Price (₹)"
                          value={newPlan.price}
                          onChange={(e) => setNewPlan({ ...newPlan, price: e.target.value })}
                          className="w-full px-3 py-2 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition text-sm"
                        />
                        <input
                          type="number"
                          placeholder="Max Players"
                          value={newPlan.players}
                          onChange={(e) => setNewPlan({ ...newPlan, players: e.target.value })}
                          className="w-full px-3 py-2 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition text-sm"
                        />
                        <input
                          type="number"
                          placeholder="Storage (GB)"
                          value={newPlan.storage}
                          onChange={(e) => setNewPlan({ ...newPlan, storage: e.target.value })}
                          className="w-full px-3 py-2 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition text-sm"
                        />
                        <input
                          type="number"
                          placeholder="RAM (GB)"
                          value={newPlan.ram}
                          onChange={(e) => setNewPlan({ ...newPlan, ram: e.target.value })}
                          className="w-full px-3 py-2 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition text-sm"
                        />
                        <input
                          type="number"
                          placeholder="CPU %"
                          value={newPlan.cpu}
                          onChange={(e) => setNewPlan({ ...newPlan, cpu: e.target.value })}
                          className="w-full px-3 py-2 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition text-sm"
                        />
                        <button
                          onClick={handleAddPlan}
                          className="w-full px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-semibold hover:shadow-neon-blue transition text-sm"
                        >
                          Add Plan
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Integrations Tab */}
            {activeTab === 'integrations' && (
              <div className="max-w-4xl space-y-8">
                <h2 className="text-2xl font-bold">Platform Integrations</h2>

                <div className="grid md:grid-cols-2 gap-6">
                  {/* Pterodactyl Card */}
                  <div className="card-glass border border-purple-500/20 rounded-xl p-6 bg-gradient-to-br from-purple-600/10 to-transparent">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold flex items-center gap-2 mb-1">
                          <span>🎮</span> Pterodactyl
                        </h3>
                        <p className="text-sm text-gray-400">Game server panel integration</p>
                      </div>
                      <span className="px-3 py-1 bg-red-500/20 text-red-400 text-xs font-semibold rounded-full">
                        Not Configured
                      </span>
                    </div>

                    <p className="text-sm text-gray-300 mb-6">
                      Connect your Pterodactyl panel to automatically create and manage game servers.
                    </p>

                    <div className="space-y-2 mb-6 text-xs text-gray-400">
                      <p className="flex items-center gap-2">
                        <span>✓</span> Auto server creation
                      </p>
                      <p className="flex items-center gap-2">
                        <span>✓</span> Real-time console access
                      </p>
                      <p className="flex items-center gap-2">
                        <span>✓</span> Resource management
                      </p>
                    </div>

                    <button
                      onClick={() => navigate('/admin/pterodactyl')}
                      className="w-full px-4 py-2 border-2 border-purple-500/50 text-purple-400 rounded-lg hover:bg-purple-500/10 transition font-semibold text-sm"
                    >
                      Configure Pterodactyl
                    </button>
                  </div>

                  {/* Payment Integration Card */}
                  <div className="card-glass border border-green-500/20 rounded-xl p-6 bg-gradient-to-br from-green-600/10 to-transparent">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold flex items-center gap-2 mb-1">
                          <span>💳</span> UPI Payments
                        </h3>
                        <p className="text-sm text-gray-400">Indian payment processing</p>
                      </div>
                      <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs font-semibold rounded-full">
                        Configured
                      </span>
                    </div>

                    <p className="text-sm text-gray-300 mb-6">
                      Accept payments via UPI with manual verification and approval workflow.
                    </p>

                    <div className="p-3 bg-black/20 rounded-lg mb-6">
                      <p className="text-xs text-gray-400 mb-1">UPI ID:</p>
                      <p className="font-mono text-sm text-green-400">{settings?.ownerUpiId || 'owner@upi'}</p>
                    </div>

                    <button className="w-full px-4 py-2 bg-green-600/20 border border-green-500/50 text-green-400 rounded-lg hover:bg-green-600/30 transition font-semibold text-sm">
                      Manage UPI
                    </button>
                  </div>

                  {/* Discord Integration Card */}
                  <div className="card-glass border border-blue-500/20 rounded-xl p-6 bg-gradient-to-br from-blue-600/10 to-transparent">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold flex items-center gap-2 mb-1">
                          <span>💬</span> Discord
                        </h3>
                        <p className="text-sm text-gray-400">Community notifications</p>
                      </div>
                      <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 text-xs font-semibold rounded-full">
                        Optional
                      </span>
                    </div>

                    <p className="text-sm text-gray-300 mb-6">
                      Send notifications to Discord for new servers, payments, and alerts.
                    </p>

                    <div className="space-y-2 mb-6 text-xs text-gray-400">
                      <p className="flex items-center gap-2">
                        <span>○</span> Webhook notifications
                      </p>
                      <p className="flex items-center gap-2">
                        <span>○</span> User management
                      </p>
                      <p className="flex items-center gap-2">
                        <span>○</span> Support tickets
                      </p>
                    </div>

                    <button className="w-full px-4 py-2 bg-blue-600/20 border border-blue-500/50 text-blue-400 rounded-lg hover:bg-blue-600/30 transition font-semibold text-sm">
                      Configure Discord
                    </button>
                  </div>

                  {/* Email Integration Card */}
                  <div className="card-glass border border-pink-500/20 rounded-xl p-6 bg-gradient-to-br from-pink-600/10 to-transparent">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold flex items-center gap-2 mb-1">
                          <span>📧</span> Email
                        </h3>
                        <p className="text-sm text-gray-400">Transactional emails</p>
                      </div>
                      <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 text-xs font-semibold rounded-full">
                        Optional
                      </span>
                    </div>

                    <p className="text-sm text-gray-300 mb-6">
                      Send confirmation emails for signups, payments, and server alerts.
                    </p>

                    <div className="space-y-2 mb-6 text-xs text-gray-400">
                      <p className="flex items-center gap-2">
                        <span>○</span> SMTP support
                      </p>
                      <p className="flex items-center gap-2">
                        <span>○</span> Email templates
                      </p>
                      <p className="flex items-center gap-2">
                        <span>○</span> Bulk campaigns
                      </p>
                    </div>

                    <button className="w-full px-4 py-2 bg-pink-600/20 border border-pink-500/50 text-pink-400 rounded-lg hover:bg-pink-600/30 transition font-semibold text-sm">
                      Configure Email
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
