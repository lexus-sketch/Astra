import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

export default function Navbar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
    setMobileMenuOpen(false)
  }

  return (
    <nav className="bg-gradient-to-r from-blue-950/40 via-purple-950/40 to-blue-950/40 border-b border-blue-500/20 sticky top-0 z-50 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div
            className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition"
            onClick={() => navigate('/')}
          >
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-neon-blue">
              <span className="text-white font-black text-xl">A</span>
            </div>
            <span className="text-xl font-black bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Astra
            </span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            {!user ? (
              <>
                <button
                  onClick={() => navigate('/')}
                  className="text-gray-300 hover:text-white transition font-semibold"
                >
                  Home
                </button>
                <button
                  onClick={() => navigate('/plans')}
                  className="text-gray-300 hover:text-white transition font-semibold"
                >
                  Plans
                </button>
                <button
                  onClick={() => navigate('/contact')}
                  className="text-gray-300 hover:text-white transition font-semibold"
                >
                  Contact
                </button>
                <div className="flex gap-3">
                  <button
                    onClick={() => navigate('/login')}
                    className="px-4 py-2 border-2 border-blue-500/50 text-blue-300 rounded-lg hover:border-blue-500 hover:bg-blue-500/10 transition font-semibold"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => navigate('/signup')}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:shadow-neon-blue transition font-semibold"
                  >
                    Sign Up
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-4 pr-4 border-r border-blue-500/20">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-white">{user.name}</p>
                    <p className="text-xs text-gray-400 capitalize">{user.role} Account</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                    <span className="text-white font-bold text-sm">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 border-2 border-red-500/50 text-red-400 rounded-lg hover:border-red-500 hover:bg-red-500/10 transition font-semibold"
                >
                  Logout
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-300 hover:text-white transition text-2xl"
            >
              ☰
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-blue-500/20 py-4 space-y-3 bg-blue-950/20">
            {!user ? (
              <>
                <button
                  onClick={() => {
                    navigate('/')
                    setMobileMenuOpen(false)
                  }}
                  className="block w-full text-left px-4 py-2 text-gray-300 hover:text-white hover:bg-blue-500/10 transition rounded-lg"
                >
                  Home
                </button>
                <button
                  onClick={() => {
                    navigate('/plans')
                    setMobileMenuOpen(false)
                  }}
                  className="block w-full text-left px-4 py-2 text-gray-300 hover:text-white hover:bg-blue-500/10 transition rounded-lg"
                >
                  Plans
                </button>
                <button
                  onClick={() => {
                    navigate('/contact')
                    setMobileMenuOpen(false)
                  }}
                  className="block w-full text-left px-4 py-2 text-gray-300 hover:text-white hover:bg-blue-500/10 transition rounded-lg"
                >
                  Contact
                </button>
                <div className="px-4 pt-2 space-y-2">
                  <button
                    onClick={() => {
                      navigate('/login')
                      setMobileMenuOpen(false)
                    }}
                    className="w-full px-4 py-2 border-2 border-blue-500/50 text-blue-300 rounded-lg hover:bg-blue-500/10 transition font-semibold"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => {
                      navigate('/signup')
                      setMobileMenuOpen(false)
                    }}
                    className="w-full px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg transition font-semibold"
                  >
                    Sign Up
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="px-4 py-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                  <p className="text-sm font-semibold text-white">{user.name}</p>
                  <p className="text-xs text-gray-400 capitalize">{user.role} Account</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-2 border-2 border-red-500/50 text-red-400 rounded-lg hover:bg-red-500/10 transition font-semibold"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
