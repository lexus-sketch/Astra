import axios, { AxiosError, AxiosInstance } from 'axios'
import { useAuthStore } from '@/store/authStore'

const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: '/api',
    headers: {
      'Content-Type': 'application/json'
    }
  })

  // Add token to requests
  client.interceptors.request.use((config) => {
    const token = useAuthStore.getState().token || localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })

  // Handle errors
  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      if (error.response?.status === 401) {
        useAuthStore.getState().logout()
        window.location.href = '/login'
      }
      return Promise.reject(error)
    }
  )

  return client
}

export const apiClient = createApiClient()

// Auth endpoints
export const authAPI = {
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),
  signup: (email: string, name: string, password: string) =>
    apiClient.post('/auth/signup', { email, name, password }),
  getProfile: () => apiClient.get('/auth/profile'),
  logout: () => apiClient.post('/auth/logout')
}

// Server endpoints
export const serverAPI = {
  listServers: () => apiClient.get('/servers'),
  getServer: (id: string) => apiClient.get(`/servers/${id}`),
  createServer: (data: any) => apiClient.post('/servers', data),
  updateServer: (id: string, data: any) =>
    apiClient.put(`/servers/${id}`, data),
  deleteServer: (id: string) => apiClient.delete(`/servers/${id}`),
  getConsole: (id: string) => apiClient.get(`/servers/${id}/console`),
  sendCommand: (id: string, command: string) =>
    apiClient.post(`/servers/${id}/console`, { command }),
  sendServerCommand: (id: string, command: string) =>
    apiClient.post(`/servers/${id}/console`, { command }),
  getFiles: (id: string, path?: string) =>
    apiClient.get(`/servers/${id}/files`, { params: { path } }),
  getServerFiles: (id: string, directory: string = '/') =>
    apiClient.get(`/servers/${id}/files`, { params: { directory } }),
  uploadFile: (id: string, formData: FormData) =>
    apiClient.post(`/servers/${id}/files/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  deleteFile: (id: string, path: string) =>
    apiClient.delete(`/servers/${id}/files`, { params: { path } }),
  deleteServerFile: (id: string, location: string) =>
    apiClient.delete(`/servers/${id}/files`, { params: { location } }),
  getPlayers: (id: string) => apiClient.get(`/servers/${id}/players`),
  getServerPlayers: (id: string) => apiClient.get(`/servers/${id}/players`),
  kickPlayer: (id: string, playerName: string) =>
    apiClient.post(`/servers/${id}/players/${playerName}/kick`),
  kickServerPlayer: (id: string, playerName: string) =>
    apiClient.post(`/servers/${id}/players/${playerName}/kick`),
  getMods: (id: string) => apiClient.get(`/servers/${id}/mods`),
  getServerMods: (id: string) => apiClient.get(`/servers/${id}/mods`),
  installMod: (id: string, modId: string) =>
    apiClient.post(`/servers/${id}/mods/install`, { modId }),
  installServerMod: (id: string, modUrl: string, modName: string) =>
    apiClient.post(`/servers/${id}/mods/install`, { modUrl, modName }),
  uninstallMod: (id: string, modId: string) =>
    apiClient.delete(`/servers/${id}/mods/${modId}`),
  uninstallServerMod: (id: string, modName: string) =>
    apiClient.delete(`/servers/${id}/mods/${modName}`),
  // New endpoints
  getServerStats: (id: string) => apiClient.get(`/servers/${id}/stats`),
  getServerProperties: (id: string) => apiClient.get(`/servers/${id}/properties`),
  updateServerProperties: (id: string, properties: Record<string, string>) =>
    apiClient.put(`/servers/${id}/properties`, properties),
  getServerVersion: (id: string) => apiClient.get(`/servers/${id}/version`),
  setServerVersion: (id: string, version: string) =>
    apiClient.post(`/servers/${id}/version`, { version }),
  searchModrinthMods: (id: string, query: string, version: string) =>
    apiClient.get(`/servers/${id}/mods/search/modrinth`, { params: { query, version } }),
  searchCurseForgeMods: (id: string, query: string, version: string) =>
    apiClient.get(`/servers/${id}/mods/search/curseforge`, { params: { query, version } })
}

// Payment endpoints
export const paymentAPI = {
  initiatePayment: (planId: string, amount: number) =>
    apiClient.post('/payments/initiate', { planId, amount }),
  submitPaymentProof: (paymentId: string, utrNumber: string, screenshot: File) => {
    const formData = new FormData()
    formData.append('utrNumber', utrNumber)
    formData.append('screenshot', screenshot)
    return apiClient.post(`/payments/${paymentId}/submit`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },
  getPayments: () => apiClient.get('/payments'),
  getPaymentStatus: (id: string) => apiClient.get(`/payments/${id}`)
}

// Admin endpoints
export const adminAPI = {
  getDashboard: () => apiClient.get('/admin/dashboard'),
  getUsers: (page?: number, limit?: number) =>
    apiClient.get('/admin/users', { params: { page, limit } }),
  getServers: (page?: number, limit?: number) =>
    apiClient.get('/admin/servers', { params: { page, limit } }),
  getPayments: (status?: string, page?: number, limit?: number) =>
    apiClient.get('/admin/payments', { params: { status, page, limit } }),
  approvePayment: (id: string) => apiClient.post(`/admin/payments/${id}/approve`),
  rejectPayment: (id: string, reason: string) =>
    apiClient.post(`/admin/payments/${id}/reject`, { reason }),
  getSettings: () => apiClient.get('/admin/settings'),
  updateSettings: (data: any) => apiClient.put('/admin/settings', data),
  getPlans: () => apiClient.get('/admin/plans'),
  createPlan: (data: any) => apiClient.post('/admin/plans', data),
  updatePlan: (id: string, data: any) => apiClient.put(`/admin/plans/${id}`, data),
  deletePlan: (id: string) => apiClient.delete(`/admin/plans/${id}`)
}

// Public endpoints
export const publicAPI = {
  getPlans: () => apiClient.get('/plans'),
  contactSubmit: (data: any) => apiClient.post('/contact', data)
}
