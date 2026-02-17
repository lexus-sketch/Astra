import { create } from 'zustand'

export interface Payment {
  id: string
  userId: string
  amount: number
  planId: string
  status: 'pending' | 'approved' | 'rejected'
  utrNumber: string
  createdAt: string
  approvedAt: string | null
}

interface PaymentStore {
  payments: Payment[]
  isLoading: boolean
  error: string | null
  setPayments: (payments: Payment[]) => void
  updatePayment: (id: string, updates: Partial<Payment>) => void
  addPayment: (payment: Payment) => void
  setError: (error: string | null) => void
}

export const usePaymentStore = create<PaymentStore>((set) => ({
  payments: [],
  isLoading: false,
  error: null,

  setPayments: (payments) => set({ payments }),

  updatePayment: (id, updates) =>
    set((state) => ({
      payments: state.payments.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      )
    })),

  addPayment: (payment) =>
    set((state) => ({
      payments: [...state.payments, payment]
    })),

  setError: (error) => set({ error })
}))
