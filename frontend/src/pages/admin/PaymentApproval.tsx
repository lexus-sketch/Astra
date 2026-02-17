import React, { useEffect, useState } from 'react'
import { adminAPI } from '@/api/client'

export default function AdminPaymentApproval() {
  const [payments, setPayments] = useState<any[]>([])
  const [filter, setFilter] = useState('pending')

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const response = await adminAPI.getPayments(filter)
        setPayments(response.data)
      } catch (error) {
        console.error(error)
      }
    }
    fetchPayments()
  }, [filter])

  const handleApprove = async (id: string) => {
    try {
      await adminAPI.approvePayment(id)
      setPayments(payments.filter((p) => p.id !== id))
    } catch (error) {
      console.error(error)
    }
  }

  const handleReject = async (id: string) => {
    try {
      await adminAPI.rejectPayment(id, 'Invalid UTR')
      setPayments(payments.filter((p) => p.id !== id))
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div>
      <h1 className="text-4xl font-bold gradient-text mb-8">Payment Approvals</h1>

      <div className="mb-6 flex gap-4">
        {['pending', 'approved', 'rejected'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg transition ${
              filter === status
                ? 'bg-blue-500/30 text-blue-400 border border-blue-500/50'
                : 'border border-blue-500/20 text-gray-400 hover:text-gray-300'
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      <div className="card-glass overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-blue-500/20">
            <tr>
              <th className="text-left py-3 px-4">User</th>
              <th className="text-left py-3 px-4">Amount</th>
              <th className="text-left py-3 px-4">UTR</th>
              <th className="text-left py-3 px-4">Date</th>
              <th className="text-left py-3 px-4">Status</th>
              <th className="text-left py-3 px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr key={payment.id} className="border-b border-blue-500/10">
                <td className="py-3 px-4">{payment.userName}</td>
                <td className="py-3 px-4">₹{payment.amount}</td>
                <td className="py-3 px-4 font-mono text-sm">{payment.utrNumber}</td>
                <td className="py-3 px-4">
                  {new Date(payment.createdAt).toLocaleDateString()}
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`px-2 py-1 rounded text-xs font-semibold ${
                      payment.status === 'pending'
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : payment.status === 'approved'
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {payment.status}
                  </span>
                </td>
                <td className="py-3 px-4 flex gap-2">
                  {payment.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleApprove(payment.id)}
                        className="text-green-400 hover:text-green-300 text-sm"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(payment.id)}
                        className="text-red-400 hover:text-red-300 text-sm"
                      >
                        Reject
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
