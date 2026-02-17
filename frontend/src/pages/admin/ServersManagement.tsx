import React, { useEffect, useState } from 'react'
import { adminAPI } from '@/api/client'

export default function AdminServersManagement() {
  const [servers, setServers] = useState<any[]>([])
  const [page, setPage] = useState(1)

  useEffect(() => {
    const fetchServers = async () => {
      try {
        const response = await adminAPI.getServers(page, 10)
        setServers(response.data)
      } catch (error) {
        console.error(error)
      }
    }
    fetchServers()
  }, [page])

  return (
    <div>
      <h1 className="text-4xl font-bold gradient-text mb-8">Servers Management</h1>

      <div className="card-glass overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-blue-500/20">
            <tr>
              <th className="text-left py-3 px-4">Server Name</th>
              <th className="text-left py-3 px-4">Owner</th>
              <th className="text-left py-3 px-4">Status</th>
              <th className="text-left py-3 px-4">Players</th>
              <th className="text-left py-3 px-4">Storage</th>
              <th className="text-left py-3 px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {servers.map((server) => (
              <tr key={server.id} className="border-b border-blue-500/10">
                <td className="py-3 px-4">{server.name}</td>
                <td className="py-3 px-4">{server.owner}</td>
                <td className="py-3 px-4">
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      server.status === 'online'
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {server.status}
                  </span>
                </td>
                <td className="py-3 px-4">
                  {server.players.online}/{server.players.max}
                </td>
                <td className="py-3 px-4">
                  {server.storage.used}/{server.storage.total}GB
                </td>
                <td className="py-3 px-4">
                  <button className="text-blue-400 hover:text-blue-300 text-sm">View</button>
                  <button className="text-red-400 hover:text-red-300 text-sm ml-4">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
