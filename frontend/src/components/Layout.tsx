import React from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Sidebar from './Sidebar'
import { useAuthStore } from '@/store/authStore'

export default function Layout() {
  const { user } = useAuthStore()
  const location = useLocation()

  // Don't show sidebar on home and auth pages
  const showSidebar = user && !['/login', '/signup', '/'].includes(location.pathname)

  return (
    <div className="min-h-screen bg-dark-gradient text-gray-100">
      <Navbar />
      <div className="flex">
        {showSidebar && <Sidebar />}
        <main className={`flex-1 transition-all duration-300 ${showSidebar ? 'ml-64' : ''}`}>
          <div className="p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
