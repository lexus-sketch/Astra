import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

export default function LoginPage() {
  const [email, setEmail] = useState('admin@astra.local')
  const [password, setPassword] = useState('Admin@123456')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { login } = useAuthStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password)
      navigate('/customer/dashboard')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden p-4">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-transparent to-purple-600/10 pointer-events-none" />
      
      <div className="w-full max-w-md relative z-10">
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <div className="text-5xl font-black bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
            ASTRA
          </div>
          <p className="text-gray-400">Game Server Hosting Platform</p>
        </div>

        {/* Login Card */}
        <div className="card-glass border border-blue-500/20 p-8 rounded-2xl">
          <h2 className="text-2xl font-bold mb-6 text-center">Welcome Back</h2>

          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 text-red-300 rounded-lg text-sm animate-pulse">
              <div className="flex items-start gap-2">
                <span className="text-lg">⚠️</span>
                <div>{error}</div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                className="w-full px-4 py-3 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:bg-blue-950/60 focus:shadow-neon-blue transition disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="you@example.com"
              />
            </div>

            {/* Password Field */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-semibold text-gray-300">Password</label>
                <Link to="#" className="text-xs text-blue-400 hover:text-blue-300 transition">
                  Forgot?
                </Link>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                className="w-full px-4 py-3 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:bg-blue-950/60 focus:shadow-neon-blue transition disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="••••••••"
              />
            </div>

            {/* Remember Me */}
            <label className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-300 transition cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 accent-blue-500"
                disabled={loading}
              />
              Remember me
            </label>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold rounded-lg hover:shadow-neon-blue hover:from-blue-500 hover:to-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed mt-6"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-4">
            <div className="flex-1 h-px bg-blue-500/20" />
            <span className="text-xs text-gray-500">OR</span>
            <div className="flex-1 h-px bg-blue-500/20" />
          </div>

          {/* Demo Credentials */}
          <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg text-xs text-gray-300 mb-6">
            <p className="font-semibold text-blue-300 mb-2">📝 Demo Credentials:</p>
            <p>Email: <span className="font-mono text-blue-400">admin@astra.local</span></p>
            <p>Password: <span className="font-mono text-blue-400">Admin@123456</span></p>
          </div>

          {/* Sign Up Link */}
          <p className="text-center text-gray-400 text-sm">
            New to ASTRA?{' '}
            <Link to="/signup" className="text-blue-400 hover:text-blue-300 font-semibold transition">
              Create Account
            </Link>
          </p>
        </div>

        {/* Footer Links */}
        <div className="mt-6 flex justify-center gap-6 text-xs text-gray-500">
          <Link to="/" className="hover:text-gray-300 transition">
            Home
          </Link>
          <Link to="/contact" className="hover:text-gray-300 transition">
            Support
          </Link>
          <a href="#" className="hover:text-gray-300 transition">
            Status
          </a>
        </div>
      </div>
    </div>
  )
}
