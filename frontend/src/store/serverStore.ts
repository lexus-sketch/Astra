import { create } from 'zustand'

export interface Server {
  id: string
  name: string
  gameType: 'minecraft' | 'other'
  status: 'online' | 'offline' | 'starting' | 'stopping'
  players: { online: number; max: number }
  storage: { used: number; total: number }
  cpu: number
  memory: { used: number; total: number }
  ipAddress: string
  port: number
  version: string
  properties: Record<string, string>
}

interface ServerStore {
  servers: Server[]
  selectedServer: Server | null
  isLoading: boolean
  error: string | null
  setServers: (servers: Server[]) => void
  setSelectedServer: (server: Server | null) => void
  updateServer: (id: string, updates: Partial<Server>) => void
  addServer: (server: Server) => void
  removeServer: (id: string) => void
  setError: (error: string | null) => void
}

export const useServerStore = create<ServerStore>((set) => ({
  servers: [],
  selectedServer: null,
  isLoading: false,
  error: null,

  setServers: (servers) => set({ servers }),
  setSelectedServer: (server) => set({ selectedServer: server }),

  updateServer: (id, updates) =>
    set((state) => ({
      servers: state.servers.map((s) =>
        s.id === id ? { ...s, ...updates } : s
      ),
      selectedServer:
        state.selectedServer?.id === id
          ? { ...state.selectedServer, ...updates }
          : state.selectedServer
    })),

  addServer: (server) =>
    set((state) => ({
      servers: [...state.servers, server]
    })),

  removeServer: (id) =>
    set((state) => ({
      servers: state.servers.filter((s) => s.id !== id),
      selectedServer: state.selectedServer?.id === id ? null : state.selectedServer
    })),

  setError: (error) => set({ error })
}))
