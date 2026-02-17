import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useServerStore } from '@/store/serverStore'
import { serverAPI } from '@/api/client'
import { CustomPterodactylPanel } from '@/components/CustomPterodactylPanel'

export default function ServerManagement() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { selectedServer, setSelectedServer } = useServerStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    const fetchServer = async () => {
      try {
        const response = await serverAPI.getServer(id)
        setSelectedServer(response.data)
      } catch (error) {
        console.error('Failed to fetch server:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchServer()
  }, [id, setSelectedServer])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400">Loading server...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-6">
      <div className="ml-64">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <button
              onClick={() => navigate('/customer/servers')}
              className="text-blue-400 hover:text-blue-300 mb-2 text-sm flex items-center gap-1"
            >
              ← Back to Servers
            </button>
            <h1 className="text-4xl font-bold gradient-text mb-2">
              {selectedServer?.name}
            </h1>
            <p className="text-gray-400">
              {selectedServer?.ipAddress || 'N/A'}:{selectedServer?.port || 'N/A'}
            </p>
          </div>
          <div className="text-right">
            <div className={`text-sm font-semibold capitalize px-4 py-2 rounded-lg ${
              selectedServer?.status === 'online'
                ? 'bg-green-500/20 text-green-300'
                : 'bg-red-500/20 text-red-300'
            }`}>
              {selectedServer?.status || 'Unknown'}
            </div>
          </div>
        </div>

        {/* Custom Pterodactyl Panel */}
        {id && selectedServer?.name && (
          <CustomPterodactylPanel 
            serverId={id} 
            serverName={selectedServer.name}
          />
        )}
      </div>
    </div>
  )
}
