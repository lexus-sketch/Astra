import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { publicAPI } from '@/api/client'

interface Plan {
  id: string
  name: string
  price: number
  players: number
  storage: number
  ram: number
  cpu: number
  features: string[]
}

export default function PlansPage() {
  const [plans, setPlans] = useState<Plan[]>([])
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly')

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await publicAPI.getPlans()
        setPlans(response.data)
      } catch (error) {
        console.error(error)
        // Set default plans if fetch fails
        setPlans([
          {
            id: '1',
            name: 'Starter',
            price: 199,
            players: 10,
            storage: 10,
            ram: 2,
            cpu: 50,
            features: ['Console Access', 'File Manager', 'Basic Support', '1 Server']
          },
          {
            id: '2',
            name: 'Professional',
            price: 499,
            players: 32,
            storage: 50,
            ram: 4,
            cpu: 100,
            features: ['Console Access', 'File Manager', 'Mod Support', 'Priority Support', '5 Servers']
          },
          {
            id: '3',
            name: 'Enterprise',
            price: 999,
            players: 128,
            storage: 200,
            ram: 8,
            cpu: 200,
            features: ['All Features', 'Dedicated Support', 'Custom Mods', '99.9% Uptime SLA', 'Unlimited Servers']
          }
        ])
      }
    }
    fetchPlans()
  }, [])

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-black gradient-text mb-4">Choose Your Plan</h1>
          <p className="text-xl text-gray-400 mb-8">
            Pick the perfect plan for your gaming server. Upgrade or downgrade anytime.
          </p>

          {/* Billing Toggle */}
          <div className="inline-flex gap-4 p-1 bg-blue-950/40 border border-blue-500/30 rounded-lg">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-6 py-2 rounded-lg font-semibold transition ${
                billingCycle === 'monthly'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-neon-blue'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-6 py-2 rounded-lg font-semibold transition ${
                billingCycle === 'yearly'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-neon-blue'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              Yearly
              <span className="ml-2 text-xs bg-green-500/30 text-green-300 px-2 py-1 rounded-full">
                Save 20%
              </span>
            </button>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {plans.map((plan, idx) => {
            const discountedPrice = billingCycle === 'yearly' ? Math.floor(plan.price * 12 * 0.8) : plan.price * 12
            const displayPrice = billingCycle === 'yearly' ? Math.floor(discountedPrice / 12) : plan.price
            const isPopular = plan.id === '2'

            return (
              <div
                key={plan.id}
                className={`relative transform transition ${
                  isPopular ? 'md:scale-105' : ''
                }`}
              >
                {/* Popular Badge */}
                {isPopular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                    <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-1 rounded-full text-sm font-bold shadow-neon-blue">
                      ⭐ Most Popular
                    </div>
                  </div>
                )}

                {/* Card */}
                <div className={`h-full card-glass border rounded-2xl p-8 flex flex-col ${
                  isPopular 
                    ? 'border-blue-400 bg-gradient-to-b from-blue-600/10 to-transparent' 
                    : 'border-blue-500/20'
                }`}>
                  {/* Plan Header */}
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold mb-4">{plan.name}</h2>
                    <div className="flex items-baseline gap-2">
                      <span className="text-5xl font-bold">₹{displayPrice}</span>
                      <span className="text-gray-400 text-lg">/month</span>
                    </div>
                    {billingCycle === 'yearly' && (
                      <p className="text-sm text-green-400 mt-2">
                        ✓ Save {Math.round((1 - (discountedPrice / (plan.price * 12))) * 100)}% with annual billing
                      </p>
                    )}
                  </div>

                  {/* Specs Grid */}
                  <div className="grid grid-cols-2 gap-4 mb-8 p-4 bg-blue-950/20 border border-blue-500/10 rounded-lg">
                    <div>
                      <p className="text-xs text-gray-400 mb-1">👥 Players</p>
                      <p className="text-lg font-bold">{plan.players}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">💾 Storage</p>
                      <p className="text-lg font-bold">{plan.storage}GB</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">🧠 RAM</p>
                      <p className="text-lg font-bold">{plan.ram}GB</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">⚙️ CPU</p>
                      <p className="text-lg font-bold">{plan.cpu}%</p>
                    </div>
                  </div>

                  {/* Features List */}
                  <div className="flex-grow mb-8">
                    <p className="text-sm font-semibold text-gray-300 mb-4">Features</p>
                    <ul className="space-y-3">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-3">
                          <span className={`text-lg mt-0.5 ${
                            isPopular ? 'text-blue-400' : 'text-purple-400'
                          }`}>✓</span>
                          <span className="text-gray-300 text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* CTA Button */}
                  <Link
                    to="/signup"
                    className={`w-full py-3 font-bold rounded-lg transition text-center ${
                      isPopular
                        ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:shadow-neon-blue'
                        : 'border border-blue-500/50 text-blue-400 hover:bg-blue-500/10'
                    }`}
                  >
                    Get Started Now
                  </Link>

                  {/* Support Info */}
                  <p className="text-xs text-gray-500 text-center mt-4">
                    {idx === 0 && 'Perfect for casual gamers'}
                    {idx === 1 && 'Most popular choice'}
                    {idx === 2 && 'For large communities'}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Comparison Table */}
        <div className="card-glass border border-blue-500/20 rounded-2xl overflow-hidden">
          <div className="p-8 border-b border-blue-500/20">
            <h3 className="text-2xl font-bold">Detailed Comparison</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-blue-500/20">
                  <th className="px-8 py-4 text-left text-sm font-semibold text-gray-300">Feature</th>
                  {plans.map((plan) => (
                    <th key={plan.id} className="px-8 py-4 text-center text-sm font-semibold text-gray-300">
                      {plan.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="text-sm">
                {[
                  { feature: 'Max Players', values: plans.map(p => p.players) },
                  { feature: 'Storage', values: plans.map(p => `${p.storage}GB`) },
                  { feature: 'RAM', values: plans.map(p => `${p.ram}GB`) },
                  { feature: 'CPU Priority', values: plans.map(p => `${p.cpu}%`) },
                  { feature: 'Console Access', values: ['✓', '✓', '✓'] },
                  { feature: 'File Manager', values: ['✓', '✓', '✓'] },
                  { feature: 'Mod Support', values: ['✗', '✓', '✓'] },
                  { feature: '24/7 Support', values: ['Email', 'Priority', 'Dedicated'] },
                  { feature: 'Uptime SLA', values: ['99%', '99.5%', '99.9%'] }
                ].map((row) => (
                  <tr key={row.feature} className="border-b border-blue-500/10 hover:bg-blue-500/5 transition">
                    <td className="px-8 py-4 font-semibold text-gray-300">{row.feature}</td>
                    {row.values.map((value, idx) => (
                      <td key={idx} className="px-8 py-4 text-center text-gray-400">
                        {value}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-16">
          <h3 className="text-3xl font-bold mb-8 text-center">Frequently Asked Questions</h3>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              {
                q: 'Can I upgrade or downgrade my plan?',
                a: 'Yes! You can upgrade or downgrade your plan anytime. Changes take effect immediately.'
              },
              {
                q: 'Do you offer refunds?',
                a: 'We offer a 7-day money-back guarantee for new accounts. No questions asked.'
              },
              {
                q: 'What happens if I exceed limits?',
                a: 'Your server will continue running. You\'ll be notified and offered to upgrade.'
              },
              {
                q: 'Is there a contract?',
                a: 'No contracts! Pay month-to-month or save 20% with annual billing.'
              }
            ].map((faq, idx) => (
              <div key={idx} className="card-glass border border-blue-500/20 p-6 rounded-xl">
                <h4 className="font-bold mb-3">{faq.q}</h4>
                <p className="text-gray-400 text-sm">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
