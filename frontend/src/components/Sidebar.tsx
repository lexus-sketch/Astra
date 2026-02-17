import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

export default function Sidebar() {
  const { user, logout } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()
  const [expandedSection, setExpandedSection] = useState<string | null>(null)

  const isActive = (path: string) => location.pathname.startsWith(path)

  const customerSections = [
    {
      title: 'MAIN',
      links: [
        { label: 'Dashboard', path: '/customer/dashboard', icon: '🏠' },
        { label: 'Servers', path: '/customer/servers', icon: '🖥️' },
      ]
    },
    {
      title: 'ACCOUNT',
      links: [
        { label: 'Payments', path: '/customer/payments', icon: '💳' }
      ]
    }
  ]

  const adminSections = [
    {
      title: 'MAIN',
      links: [
        { label: 'Dashboard', path: '/admin/dashboard', icon: '📊' },
      ]
    },
    {
      title: 'MANAGEMENT',
      links: [
        { label: 'Servers', path: '/admin/servers', icon: '🖥️' },
        { label: 'Payments', path: '/admin/payments', icon: '💰' },
      ]
    },
    {
      title: 'SETTINGS',
      links: [
        { label: 'Settings', path: '/admin/settings', icon: '⚙️' }
      ]
    }
  ]

  const sections = user?.role === 'admin' ? adminSections : customerSections

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <aside className="w-64 bg-gradient-to-b from-blue-950/40 to-purple-950/20 border-r border-blue-500/20 min-h-screen fixed left-0 top-16 p-4 flex flex-col overflow-y-auto">
      {/* Sidebar Content */}
      <div className="flex-grow space-y-6">
        {sections.map((section) => (
          <div key={section.title}>
            <p className="text-xs font-bold text-gray-500 px-4 py-2 uppercase tracking-wider">
              {section.title}
            </p>
            <div className="space-y-1">
              {section.links.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive(link.path)
                      ? 'bg-blue-600/30 text-blue-300 border border-blue-500/50 shadow-neon-blue'
                      : 'text-gray-400 hover:text-gray-300 hover:bg-blue-500/10 border border-transparent'
                  }`}
                >
                  <span className="text-lg">{link.icon}</span>
                  <span className="font-semibold">{link.label}</span>
                  {isActive(link.path) && (
                    <div className="ml-auto w-2 h-2 bg-blue-400 rounded-full" />
                  )}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* User Profile & Logout */}
      <div className="border-t border-blue-500/20 pt-4 mt-auto">
        <div className="mb-4 p-3 bg-blue-600/20 border border-blue-500/30 rounded-lg">
          <p className="text-xs text-gray-400">Logged in as</p>
          <p className="text-sm font-bold text-blue-300 truncate">{user?.name || user?.email}</p>
          <p className="text-xs text-gray-500 capitalize">{user?.role} Account</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full px-4 py-2 bg-red-600/20 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-600/30 transition font-semibold text-sm flex items-center justify-center gap-2"
        >
          <span>🚪</span> Logout
        </button>
      </div>
    </aside>
  )
}
