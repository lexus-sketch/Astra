import { useEffect, useState } from 'react'
import io, { Socket } from 'socket.io-client'
import { useAuthStore } from '@/store/authStore'

export interface ConsoleOutput {
  timestamp: number
  message: string
  level: 'info' | 'warn' | 'error'
}

export interface ServerStats {
  cpu: number
  memory: number
  players: number
  tps: number
}

export const useServerConsole = (serverId: string) => {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [console, setConsole] = useState<ConsoleOutput[]>([])
  const [stats, setStats] = useState<ServerStats | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const token = useAuthStore((state) => state.token)

  useEffect(() => {
    if (!token || !serverId) return

    const newSocket = io(window.location.origin, {
      auth: { token },
      query: { serverId }
    })

    newSocket.on('connect', () => {
      setIsConnected(true)
      newSocket.emit('join-console', serverId)
    })

    newSocket.on('console-output', (data: ConsoleOutput) => {
      setConsole((prev) => [...prev, data])
    })

    newSocket.on('server-stats', (data: ServerStats) => {
      setStats(data)
    })

    newSocket.on('disconnect', () => {
      setIsConnected(false)
    })

    setSocket(newSocket)

    return () => {
      newSocket.disconnect()
    }
  }, [serverId, token])

  const sendCommand = (command: string) => {
    if (socket && isConnected) {
      socket.emit('console-command', { serverId, command })
    }
  }

  const clearConsole = () => {
    setConsole([])
  }

  return { console, stats, isConnected, sendCommand, clearConsole, socket }
}
