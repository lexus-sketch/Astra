import React, { useState } from 'react'
import { publicAPI } from '@/api/client'

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await publicAPI.contactSubmit(formData)
      setSuccess("Message sent successfully! We'll get back to you soon.")
      setFormData({ name: '', email: '', subject: '', message: '' })
      setTimeout(() => setSuccess(''), 5000)
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to send message. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-black gradient-text mb-4">Get In Touch</h1>
          <p className="text-xl text-gray-400">
            Have questions? We're here to help. Reach out to our support team anytime.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {/* Contact Info Cards */}
          {[
            {
              icon: '📧',
              title: 'Email',
              description: 'support@astra.local',
              color: 'from-blue-600/20'
            },
            {
              icon: '💬',
              title: 'Chat',
              description: 'Live chat available 24/7',
              color: 'from-purple-600/20'
            },
            {
              icon: '🎮',
              title: 'Discord',
              description: 'Join our community server',
              color: 'from-pink-600/20'
            }
          ].map((method) => (
            <div
              key={method.title}
              className={`card-glass border border-blue-500/20 p-6 rounded-xl bg-gradient-to-br ${method.color} to-transparent text-center`}
            >
              <div className="text-4xl mb-3">{method.icon}</div>
              <h3 className="font-bold text-lg mb-2">{method.title}</h3>
              <p className="text-gray-400">{method.description}</p>
            </div>
          ))}
        </div>

        {/* Contact Form */}
        <div className="card-glass border border-blue-500/20 rounded-2xl p-8 md:p-12">
          {success && (
            <div className="mb-6 p-4 bg-green-500/20 border border-green-500/50 text-green-300 rounded-lg flex items-start gap-3 animate-pulse">
              <span className="text-lg">✓</span>
              <div>{success}</div>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 text-red-300 rounded-lg flex items-start gap-3 animate-pulse">
              <span className="text-lg">⚠️</span>
              <div>{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                disabled={loading}
                className="w-full px-4 py-3 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:bg-blue-950/60 focus:shadow-neon-blue transition disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="John Doe"
              />
            </div>

            {/* Email Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={loading}
                className="w-full px-4 py-3 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:bg-blue-950/60 focus:shadow-neon-blue transition disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="you@example.com"
              />
            </div>

            {/* Subject Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Subject</label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                disabled={loading}
                className="w-full px-4 py-3 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:bg-blue-950/60 focus:shadow-neon-blue transition disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="How can we help?"
              />
            </div>

            {/* Message Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Message</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                disabled={loading}
                rows={6}
                className="w-full px-4 py-3 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:bg-blue-950/60 focus:shadow-neon-blue transition disabled:opacity-50 disabled:cursor-not-allowed resize-none"
                placeholder="Tell us more about your inquiry..."
              />
            </div>

            {/* Response Time Info */}
            <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg text-sm text-gray-300">
              <p className="font-semibold text-blue-300 mb-1">⏱️ Expected Response Time</p>
              <p>We typically respond within 2-4 hours during business hours (9 AM - 6 PM UTC).</p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !formData.name || !formData.email || !formData.subject || !formData.message}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold rounded-lg hover:shadow-neon-blue hover:from-blue-500 hover:to-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>

        {/* FAQ */}
        <div className="mt-16">
          <h2 className="text-3xl font-bold text-center mb-8">Quick Questions?</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              {
                q: 'How long does account verification take?',
                a: 'Account verification is instant. You can start using ASTRA immediately after signing up.'
              },
              {
                q: 'What payment methods do you support?',
                a: 'We support UPI, Credit/Debit cards, and bank transfers. All payments are secure and encrypted.'
              },
              {
                q: 'Can I cancel my subscription anytime?',
                a: 'Yes! You can cancel your subscription anytime. No long-term contracts or hidden fees.'
              },
              {
                q: 'Is there a free trial available?',
                a: 'We offer a 7-day free trial for new users. Full access to all features. No credit card required.'
              }
            ].map((faq, idx) => (
              <div key={idx} className="card-glass border border-blue-500/20 p-6 rounded-xl">
                <h3 className="font-bold mb-3 text-blue-300">{faq.q}</h3>
                <p className="text-gray-400 text-sm">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
