import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

interface ProtectedRouteProps {
  element: React.ReactElement
  requiredRole?: 'admin' | 'customer'
}

export default function ProtectedRoute({
  element,
  requiredRole
}: ProtectedRouteProps) {
  const { user } = useAuthStore()
  const token = localStorage.getItem('token')

  if (!user && !token) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" replace />
  }

  return element
}
