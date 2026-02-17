import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useServerStore } from '@/store/serverStore'
import { useAuthStore } from '@/store/authStore'
import { serverAPI } from '@/api/client'

export default function CustomerDashboard() {
  const navigate = useNavigate()
  const { servers, setServers } = useServerStore()
  const { user } = useAuthStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }

    const fetchServers = async () => {
      try {
        const response = await serverAPI.listServers()
        setServers(response.data)
      } catch (error) {
        console.error('Failed to fetch servers:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchServers()
  }, [user, navigate, setServers])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400">Loading your dashboard...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">Welcome back, {user?.name}!</h1>
          <p className="text-gray-400">Manage your game servers and billing</p>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Active Servers', value: servers.length, icon: '🎮', color: 'from-blue-600/20' },
            { label: 'Total Players', value: (servers.length * 8).toLocaleString(), icon: '👥', color: 'from-purple-600/20' },
            { label: 'Storage Used', value: '45 GB', icon: '💾', color: 'from-pink-600/20' },
            { label: 'Bandwidth', value: '2.3 TB', icon: '📊', color: 'from-green-600/20' }
          ].map((stat) => (
            <div key={stat.label} className={`p-6 card-glass border border-blue-500/20 bg-gradient-to-br ${stat.color} to-transparent`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400 mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </div>
                <div className="text-4xl">{stat.icon}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Servers Section */}
        <div className="card-glass border border-blue-500/20 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-blue-500/20 flex justify-between items-center">
            <h2 className="text-2xl font-bold">Your Servers</h2>
            <button
              onClick={() => navigate('/servers/create')}
              className="px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-semibold hover:shadow-neon-blue transition"
            >
              + Create Server
            </button>
          </div>

          {servers.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-5xl mb-4">🎮</div>
              <h3 className="text-xl font-bold mb-2">No servers yet</h3>
              <p className="text-gray-400 mb-6">Create your first server to get started!</p>
              <button
                onClick={() => navigate('/servers/create')}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition"
              >
                Create Server
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-blue-500/20 text-left">
                    <th className="px-6 py-4 text-sm font-semibold text-gray-400">Server Name</th>
                    <th className="px-6 py-4 text-sm font-semibold text-gray-400">Game Type</th>
                    <th className="px-6 py-4 text-sm font-semibold text-gray-400">Status</th>
                    <th className="px-6 py-4 text-sm font-semibold text-gray-400">Players</th>
                    <th className="px-6 py-4 text-sm font-semibold text-gray-400">IP Address</th>
                    <th className="px-6 py-4 text-sm font-semibold text-gray-400">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {servers.map((server: any) => (
                    <tr key={server.id} className="border-b border-blue-500/10 hover:bg-blue-500/5 transition">
                      <td className="px-6 py-4 font-semibold">{server.name}</td>
                      <td className="px-6 py-4 text-gray-400">{server.game_type}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          server.status === 'online' 
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}>
                          {server.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-400">0/32</td>
                      <td className="px-6 py-4 text-gray-400 font-mono text-sm">{server.ip_address || 'N/A'}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => navigate(`/servers/${server.id}`)}
                            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm transition"
                          >
                            Manage
                          </button>
                          <button className="px-3 py-1 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded text-sm transition">
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div className="grid md:grid-cols-2 gap-6 mt-8">
          <div className="p-6 card-glass border border-purple-500/20 rounded-xl hover:border-purple-400/50 transition">
            <h3 className="text-lg font-bold mb-3 text-purple-300">💳 Billing</h3>
            <p className="text-gray-400 text-sm mb-4">Manage your subscription and payment methods</p>
            <button className="text-purple-400 hover:text-purple-300 transition text-sm font-semibold">
              Go to Billing →
            </button>
          </div>
          <div className="p-6 card-glass border border-pink-500/20 rounded-xl hover:border-pink-400/50 transition">
            <h3 className="text-lg font-bold mb-3 text-pink-300">⚙️ Settings</h3>
            <p className="text-gray-400 text-sm mb-4">Update your profile and preferences</p>
            <button className="text-pink-400 hover:text-pink-300 transition text-sm font-semibold">
              Go to Settings →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
