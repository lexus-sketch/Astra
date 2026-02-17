import { useAuthStore } from '@/store/authStore'
import { useEffect, useState } from 'react'

export const useProtectRoute = (requiredRole?: string) => {
  const { user } = useAuthStore()

  useEffect(() => {
    if (!user && !localStorage.getItem('token')) {
      window.location.href = '/login'
      return
    }

    if (requiredRole && user?.role !== requiredRole) {
      window.location.href = '/'
    }
  }, [user, requiredRole])

  return user
}

export const useFetch = <T,>(url: string, options?: RequestInit) => {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const token = useAuthStore((state) => state.token)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const headers = {
          'Content-Type': 'application/json',
          ...options?.headers,
          ...(token && { Authorization: `Bearer ${token}` })
        }

        const response = await fetch(url, { ...options, headers })

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const result = await response.json()
        setData(result)
      } catch (e) {
        setError(e instanceof Error ? e : new Error('Unknown error'))
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [url, token, options])

  return { data, loading, error }
}

export { useServerConsole } from './useServerConsole'
