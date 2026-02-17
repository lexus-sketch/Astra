import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useServerStore } from '@/store/serverStore'
import { serverAPI } from '@/api/client'

export default function ServerList() {
  const navigate = useNavigate()
  const { servers, setServers } = useServerStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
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
  }, [setServers])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400">Loading servers...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-6">
      <div className="ml-64">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold gradient-text mb-2">Your Servers</h1>
            <p className="text-gray-400">Manage and monitor all your game servers</p>
          </div>
          <button
            onClick={() => navigate('/customer/servers/create')}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-semibold hover:shadow-neon-blue transition"
          >
            + Create Server
          </button>
        </div>

        {servers.length === 0 ? (
          <div className="card-glass border border-blue-500/20 rounded-xl text-center py-16">
            <div className="text-5xl mb-4">🎮</div>
            <h3 className="text-2xl font-bold mb-2">No servers yet</h3>
            <p className="text-gray-400 mb-8">Create your first server to get started with ASTRA</p>
            <button
              onClick={() => navigate('/customer/servers/create')}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-semibold hover:shadow-neon-blue transition"
            >
              Create Server Now
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {servers.map((server: any) => (
              <div
                key={server.id}
                className="card-glass border border-blue-500/20 rounded-xl p-6 hover:border-blue-500/50 hover:shadow-neon-blue transition"
              >
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <span>🖥️</span>
                    {server.name}
                  </h3>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      server.status === 'online'
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {server.status}
                  </span>
                </div>

                {/* Server Info */}
                <div className="space-y-3 mb-6 p-4 bg-blue-950/20 border border-blue-500/10 rounded-lg text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">IP Address</span>
                    <span className="font-mono text-blue-300">
                      {server.ipAddress || 'N/A'}:{server.port || '25565'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Players</span>
                    <span className="font-semibold">{server.players?.online || 0}/{server.players?.max || 32}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Storage</span>
                    <span className="font-semibold">{server.storage?.used || 0}/{server.storage?.total || 10}GB</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">RAM</span>
                    <span className="font-semibold">{server.memory?.used || 0}/{server.memory?.total || 2}GB</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => navigate(`/customer/servers/${server.id}`)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition text-sm"
                  >
                    Manage
                  </button>
                  <button className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg font-semibold transition text-sm border border-red-500/30">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
