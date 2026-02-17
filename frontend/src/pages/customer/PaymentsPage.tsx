import React, { useEffect, useState } from 'react'
import { usePaymentStore } from '@/store/paymentStore'
import { paymentAPI } from '@/api/client'

export default function PaymentsPage() {
  const { payments, setPayments } = usePaymentStore()
  const [planSelected, setPlanSelected] = useState('')
  const [amount, setAmount] = useState('')
  const [utrNumber, setUtrNumber] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const response = await paymentAPI.getPayments()
        setPayments(response.data)
      } catch (error) {
        console.error(error)
      }
    }
    fetchPayments()
  }, [setPayments])

  const handleInitiatePayment = async () => {
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      await paymentAPI.initiatePayment(planSelected, parseFloat(amount))
      setSuccess('Payment initiated! Please wait for approval.')
      // Refresh payments list
      const response = await paymentAPI.getPayments()
      setPayments(response.data)
      setPlanSelected('')
      setAmount('')
      setUtrNumber('')
      setTimeout(() => setSuccess(''), 5000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to process payment')
    } finally {
      setLoading(false)
    }
  }

  const planPrices: { [key: string]: number } = {
    starter: 199,
    pro: 499,
    enterprise: 999
  }

  return (
    <div className="min-h-screen p-6">
      <div className="ml-64">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">Billing & Payments</h1>
          <p className="text-gray-400">Manage your subscription and payment history</p>
        </div>

        <div className="grid md:grid-cols-5 gap-4 mb-8">
          {[
            { label: 'Total Spent', value: '₹2,498', icon: '💰', color: 'from-green-600/20' },
            { label: 'Active Plans', value: '2', icon: '📋', color: 'from-blue-600/20' },
            { label: 'Pending Payment', value: '₹499', icon: '⏳', color: 'from-yellow-600/20' },
            { label: 'Last Payment', value: '2 days ago', icon: '📅', color: 'from-purple-600/20' },
            { label: 'Billing Cycle', value: 'Monthly', icon: '🔄', color: 'from-pink-600/20' }
          ].map((stat) => (
            <div
              key={stat.label}
              className={`card-glass border border-blue-500/20 p-4 rounded-xl bg-gradient-to-br ${stat.color} to-transparent`}
            >
              <p className="text-xs text-gray-400 mb-1">{stat.label}</p>
              <div className="flex items-center justify-between">
                <p className="text-xl font-bold">{stat.value}</p>
                <div className="text-2xl">{stat.icon}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-5 gap-8">
          {/* Payment Form */}
          <div className="md:col-span-2 card-glass border border-blue-500/20 rounded-xl p-8">
            <h2 className="text-2xl font-bold mb-6">Make a Payment</h2>

            {success && (
              <div className="mb-4 p-4 bg-green-500/20 border border-green-500/50 text-green-300 rounded-lg text-sm animate-pulse">
                ✓ {success}
              </div>
            )}

            {error && (
              <div className="mb-4 p-4 bg-red-500/20 border border-red-500/50 text-red-300 rounded-lg text-sm animate-pulse">
                ⚠️ {error}
              </div>
            )}

            <div className="space-y-5 mb-6">
              {/* Plan Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-3">Select Plan</label>
                <select
                  value={planSelected}
                  onChange={(e) => {
                    setPlanSelected(e.target.value)
                    setAmount(planPrices[e.target.value]?.toString() || '')
                  }}
                  className="w-full px-4 py-3 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white focus:outline-none focus:border-blue-500 focus:bg-blue-950/60 transition"
                >
                  <option value="">Choose a plan</option>
                  <option value="starter">Starter - ₹199/mo</option>
                  <option value="pro">Professional - ₹499/mo</option>
                  <option value="enterprise">Enterprise - ₹999/mo</option>
                </select>
              </div>

              {/* Amount Display */}
              {amount && (
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-3">Amount to Pay</label>
                  <div className="p-4 bg-blue-950/20 border border-blue-500/30 rounded-lg">
                    <p className="text-3xl font-bold text-blue-300">₹{amount}</p>
                    <p className="text-xs text-gray-400 mt-2">This amount will be charged to your account</p>
                  </div>
                </div>
              )}
            </div>

            {/* UPI Payment Instructions */}
            <div className="bg-blue-950/30 border border-blue-500/30 rounded-xl p-5 mb-6">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <span>📱</span> UPI Payment Instructions
              </h3>
              <ol className="text-sm space-y-2 text-gray-300">
                <li className="flex gap-2">
                  <span className="text-blue-400 font-bold">1</span>
                  <span>Send <span className="font-mono font-bold">₹{amount || '0'}</span> to UPI ID: <span className="font-mono text-blue-300">owner@upi</span></span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-400 font-bold">2</span>
                  <span>You'll receive a UTR number (10-12 digits) from your bank</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-400 font-bold">3</span>
                  <span>Enter the UTR number below to complete the process</span>
                </li>
              </ol>
            </div>

            {/* UPI ID Display */}
            <div className="mb-6 p-4 bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-lg">
              <p className="text-xs text-gray-400 mb-2">📋 UPI ID for Payment</p>
              <div className="flex items-center justify-between">
                <p className="text-lg font-bold text-blue-300 font-mono">owner@upi</p>
                <button className="text-blue-400 hover:text-blue-300 text-sm">Copy</button>
              </div>
            </div>

            {/* UTR Input */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-300 mb-3">UTR Number</label>
              <input
                type="text"
                value={utrNumber}
                onChange={(e) => setUtrNumber(e.target.value)}
                placeholder="Enter 10-12 digit UTR number"
                disabled={loading}
                className="w-full px-4 py-3 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:bg-blue-950/60 transition disabled:opacity-50"
              />
            </div>

            {/* Submit Button */}
            <button
              onClick={handleInitiatePayment}
              disabled={loading || !planSelected || !amount}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold rounded-lg hover:shadow-neon-blue transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : 'Submit Payment'}
            </button>
          </div>

          {/* Payment History */}
          <div className="md:col-span-3 card-glass border border-blue-500/20 rounded-xl overflow-hidden flex flex-col">
            <div className="p-6 border-b border-blue-500/20">
              <h2 className="text-2xl font-bold">Payment History</h2>
            </div>

            <div className="flex-grow overflow-y-auto">
              {payments.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="text-4xl mb-3">📭</div>
                  <p className="text-gray-400">No payments yet</p>
                </div>
              ) : (
                <div className="divide-y divide-blue-500/20">
                  {payments.map((payment: any) => (
                    <div
                      key={payment.id}
                      className="p-6 hover:bg-blue-500/5 transition"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="font-semibold text-blue-300">₹{payment.amount}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            Plan: {payment.planType?.toUpperCase() || 'Custom'}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-semibold px-3 py-1 rounded-full ${
                            payment.status === 'approved'
                              ? 'bg-green-500/20 text-green-400'
                              : payment.status === 'pending'
                                ? 'bg-yellow-500/20 text-yellow-400'
                                : 'bg-red-500/20 text-red-400'
                          }`}
                        >
                          {payment.status}
                        </span>
                      </div>
                      <div className="space-y-1 text-xs text-gray-500">
                        <p>UTR: <span className="font-mono text-gray-400">{payment.utrNumber}</span></p>
                        <p>Date: {new Date(payment.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Billing Info */}
        <div className="mt-8 card-glass border border-blue-500/20 rounded-xl p-6">
          <h3 className="text-lg font-bold mb-4">📋 Billing Information</h3>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { label: 'Account Type', value: 'Premium Customer' },
              { label: 'Billing Cycle', value: 'Monthly' },
              { label: 'Next Renewal', value: 'Mar 15, 2025' },
              { label: 'Auto-Renewal', value: 'Enabled' }
            ].map((item) => (
              <div key={item.label} className="p-4 bg-blue-950/20 border border-blue-500/20 rounded-lg">
                <p className="text-xs text-gray-400 mb-1">{item.label}</p>
                <p className="font-semibold">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
