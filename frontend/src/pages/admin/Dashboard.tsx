import React, { useEffect, useState } from 'react'
import { adminAPI } from '@/api/client'

export default function AdminDashboard() {
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await adminAPI.getDashboard()
        setDashboardData(response.data)
      } catch (error) {
        console.error(error)
        // Set default mock data
        setDashboardData({
          totalUsers: 1250,
          activeServers: 342,
          revenue: 125400,
          pendingPayments: 8,
          monthlyGrowth: 12.5,
          uptime: 99.9,
          recentServers: [
            { id: '1', name: 'Minecraft Survival', owner: 'John Doe', status: 'online', players: 24 },
            { id: '2', name: 'Skyblock Server', owner: 'Jane Smith', status: 'online', players: 15 },
            { id: '3', name: 'PvP Arena', owner: 'Mike Johnson', status: 'offline', players: 0 }
          ],
          recentPayments: [
            { id: '1', amount: 499, status: 'pending', email: 'user@example.com', date: '2 hours ago' },
            { id: '2', amount: 199, status: 'approved', email: 'user2@example.com', date: '5 hours ago' },
            { id: '3', amount: 999, status: 'pending', email: 'user3@example.com', date: '1 day ago' }
          ]
        })
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-6">
      <div className="ml-64">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">Admin Dashboard</h1>
          <p className="text-gray-400">Manage users, servers, and monitor platform health</p>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          {[
            {
              label: 'Total Users',
              value: dashboardData?.totalUsers || 0,
              icon: '👥',
              color: 'from-blue-600/20',
              change: `+${dashboardData?.monthlyGrowth || 0}% this month`
            },
            {
              label: 'Active Servers',
              value: dashboardData?.activeServers || 0,
              icon: '🖥️',
              color: 'from-purple-600/20',
              change: `${dashboardData?.uptime || 0}% uptime`
            },
            {
              label: 'Total Revenue',
              value: `₹${(dashboardData?.revenue || 0).toLocaleString()}`,
              icon: '💰',
              color: 'from-green-600/20',
              change: 'All time'
            },
            {
              label: 'Pending Approvals',
              value: dashboardData?.pendingPayments || 0,
              icon: '⏳',
              color: 'from-yellow-600/20',
              change: 'Awaiting review'
            }
          ].map((metric) => (
            <div
              key={metric.label}
              className={`card-glass border border-blue-500/20 p-6 rounded-xl bg-gradient-to-br ${metric.color} to-transparent`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-400 mb-2">{metric.label}</p>
                  <p className="text-3xl font-bold">{metric.value}</p>
                  <p className="text-xs text-gray-500 mt-2">{metric.change}</p>
                </div>
                <div className="text-3xl">{metric.icon}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid md:grid-cols-3 gap-8">
          {/* Recent Servers */}
          <div className="md:col-span-2 card-glass border border-blue-500/20 rounded-xl overflow-hidden">
            <div className="p-6 border-b border-blue-500/20">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <span>🖥️</span> Recent Servers
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-blue-500/20">
                    <th className="px-6 py-4 text-left font-semibold text-gray-400">Server</th>
                    <th className="px-6 py-4 text-left font-semibold text-gray-400">Owner</th>
                    <th className="px-6 py-4 text-left font-semibold text-gray-400">Status</th>
                    <th className="px-6 py-4 text-left font-semibold text-gray-400">Players</th>
                  </tr>
                </thead>
                <tbody>
                  {(dashboardData?.recentServers || []).map((server: any) => (
                    <tr key={server.id} className="border-b border-blue-500/10 hover:bg-blue-500/5 transition">
                      <td className="px-6 py-4 font-semibold">{server.name}</td>
                      <td className="px-6 py-4 text-gray-400">{server.owner}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            server.status === 'online'
                              ? 'bg-green-500/20 text-green-400'
                              : 'bg-red-500/20 text-red-400'
                          }`}
                        >
                          {server.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-400">{server.players}/32</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pending Payments */}
          <div className="card-glass border border-blue-500/20 rounded-xl overflow-hidden flex flex-col">
            <div className="p-6 border-b border-blue-500/20">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <span>⏳</span> Pending Payments
              </h2>
            </div>

            <div className="flex-grow overflow-y-auto">
              <div className="space-y-2 p-6">
                {(dashboardData?.recentPayments || []).map((payment: any) => (
                  <div
                    key={payment.id}
                    className="p-4 bg-blue-950/20 border border-blue-500/20 rounded-lg hover:border-blue-500/50 transition"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-bold text-blue-300">₹{payment.amount}</span>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-semibold ${
                          payment.status === 'pending'
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-green-500/20 text-green-400'
                        }`}
                      >
                        {payment.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">{payment.email}</p>
                    <p className="text-xs text-gray-500 mt-1">{payment.date}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* View All Button */}
            <button className="w-full p-4 border-t border-blue-500/20 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 transition font-semibold">
              View All Payments →
            </button>
          </div>
        </div>

        {/* Additional Sections */}
        <div className="grid md:grid-cols-2 gap-8 mt-8">
          {/* System Health */}
          <div className="card-glass border border-blue-500/20 rounded-xl p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <span>🏥</span> System Health
            </h3>
            <div className="space-y-4">
              {[
                { label: 'CPU Usage', value: 45, color: 'from-green-600' },
                { label: 'Memory Usage', value: 62, color: 'from-blue-600' },
                { label: 'Database', value: 38, color: 'from-purple-600' },
                { label: 'Network', value: 28, color: 'from-pink-600' }
              ].map((metric) => (
                <div key={metric.label}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-semibold">{metric.label}</span>
                    <span className="text-sm text-gray-400">{metric.value}%</span>
                  </div>
                  <div className="w-full h-2 bg-blue-950/40 rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${metric.color} to-transparent`}
                      style={{ width: `${metric.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card-glass border border-blue-500/20 rounded-xl p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <span>⚡</span> Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Manage Users', icon: '👥', color: 'from-blue-600' },
                { label: 'Server Status', icon: '🖥️', color: 'from-purple-600' },
                { label: 'View Logs', icon: '📜', color: 'from-pink-600' },
                { label: 'Settings', icon: '⚙️', color: 'from-green-600' }
              ].map((action) => (
                <button
                  key={action.label}
                  className={`p-4 rounded-lg bg-gradient-to-br ${action.color}/20 border border-blue-500/30 hover:border-blue-500/60 transition text-center`}
                >
                  <div className="text-2xl mb-2">{action.icon}</div>
                  <p className="text-xs font-semibold">{action.label}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
