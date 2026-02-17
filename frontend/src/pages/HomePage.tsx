import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

export default function HomePage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()

  React.useEffect(() => {
    if (user) {
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/dashboard')
    }
  }, [user, navigate])

  return (
    <div className="min-h-screen bg-dark-gradient">
      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 py-24 text-center">
        <div className="mb-12">
          <h1 className="text-6xl md:text-8xl font-black mb-6 bg-gradient-to-r from-blue-400 via-purple-400 to-blue-300 bg-clip-text text-transparent animate-pulse-glow">
            ASTRA
          </h1>
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-white">
            Next-Gen Game Server Hosting
          </h2>
          <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto leading-relaxed">
            Deploy and manage your Minecraft and game servers with enterprise-grade tools. 
            Real-time console, advanced mod support, instant scaling, and 99.9% uptime.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex gap-4 justify-center flex-wrap mb-20">
          <button
            onClick={() => navigate('/login')}
            className="px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-bold hover:shadow-neon-blue transition transform hover:scale-105 text-lg"
          >
            Login
          </button>
          <button
            onClick={() => navigate('/signup')}
            className="px-8 py-4 border-2 border-purple-500 text-purple-300 rounded-lg font-bold hover:bg-purple-500/10 transition transform hover:scale-105 text-lg"
          >
            Get Started Free
          </button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4 mb-16 md:w-2/3 mx-auto">
          {[
            { number: '10K+', label: 'Active Servers' },
            { number: '99.9%', label: 'Uptime' },
            { number: '50ms', label: 'Avg Latency' }
          ].map((stat) => (
            <div key={stat.label} className="p-4 card-glass border border-blue-500/20">
              <div className="text-3xl font-bold text-blue-400">{stat.number}</div>
              <div className="text-sm text-gray-400">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="text-4xl font-bold text-center mb-12 gradient-text">Core Features</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: '⚡', title: 'Lightning Fast', desc: 'Enterprise SSDs with 99.9% uptime guarantee' },
            { icon: '🎮', title: 'Full Control', desc: 'Complete server management & file access' },
            { icon: '🔧', title: 'Easy Setup', desc: 'Deploy servers in seconds, not hours' },
            { icon: '📊', title: 'Real Analytics', desc: 'Monitor CPU, RAM, and player stats' },
            { icon: '🛡️', title: 'Secure', desc: 'Bank-grade encryption and DDoS protection' },
            { icon: '🌍', title: 'Global', desc: 'Multiple server locations worldwide' }
          ].map((feature) => (
            <div key={feature.title} className="p-6 card-glass border border-blue-500/20 hover:border-blue-400/50 transition transform hover:scale-105">
              <div className="text-5xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-bold mb-2 text-blue-300">{feature.title}</h3>
              <p className="text-gray-400">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section className="max-w-6xl mx-auto px-4 py-24 border-t border-blue-500/20">
        <h2 className="text-4xl font-bold text-center mb-12 gradient-text">Simple Pricing</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { name: 'Starter', price: '₹199', players: '4-8 Players', specs: ['2GB RAM', '10GB Storage', '1 Server', 'Email Support'] },
            { name: 'Pro', price: '₹499', players: '16-32 Players', specs: ['8GB RAM', '50GB Storage', '3 Servers', '24/7 Support', 'Daily Backups'], popular: true },
            { name: 'Enterprise', price: 'Custom', players: 'Unlimited', specs: ['Dedicated', 'Unlimited Storage', 'Priority Support', 'API Access'] }
          ].map((plan) => (
            <div 
              key={plan.name} 
              className={`relative p-8 rounded-xl border transition transform hover:scale-105 ${
                plan.popular 
                  ? 'bg-gradient-to-br from-purple-600/20 to-transparent border-purple-500/50 shadow-lg shadow-purple-500/20' 
                  : 'card-glass border-blue-500/20'
              }`}
            >
              {plan.popular && <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-1 rounded-full text-sm font-bold">Popular</div>}
              <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
              <div className="text-4xl font-bold mb-2 gradient-text">{plan.price}</div>
              <div className="text-sm text-gray-400 mb-6">{plan.players}</div>
              <button className={`w-full py-3 mb-6 rounded-lg font-bold transition ${
                plan.popular
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}>
                Choose Plan
              </button>
              <ul className="space-y-3 text-left">
                {plan.specs.map((spec) => (
                  <li key={spec} className="text-gray-300 flex items-center text-sm">
                    <span className="text-green-400 mr-3">✓</span> {spec}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-4xl mx-auto px-4 py-24">
        <div className="p-12 card-glass border border-blue-500/30 rounded-2xl text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Launch?</h2>
          <p className="text-gray-300 mb-8">Join 10K+ game servers. Full management, zero hassle.</p>
          <button
            onClick={() => navigate('/signup')}
            className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-bold hover:shadow-neon-blue transition transform hover:scale-105"
          >
            Start Free Trial
          </button>
        </div>
      </section>
    </div>
  )
}
