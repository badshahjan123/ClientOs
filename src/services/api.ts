import axios from 'axios'
import type { Client, Project, Task, ActivityLog, File, Invoice } from '../types'

const BASE_URL = import.meta.env.VITE_API_URL || (typeof window !== 'undefined' && window.location.hostname !== 'localhost' ? '/api' : 'http://localhost:5000/api')

const apiInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

apiInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('clientos_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('clientos_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const api = {
  // Auth
  login: async (credentials: { email: string; password: string }) => {
    const { data } = await apiInstance.post('/auth/login', credentials)
    localStorage.setItem('clientos_token', data.token)
    localStorage.setItem('clientos_user_role', data.user.role || 'Admin')
    localStorage.setItem('clientos_user_email', data.user.email)
    localStorage.setItem('clientos_user_business', data.user.businessName)
    return data
  },
  
  signup: async (details: { businessName: string; email: string; password: string }) => {
    const { data } = await apiInstance.post('/auth/signup', details)
    localStorage.setItem('clientos_token', data.token)
    localStorage.setItem('clientos_user_role', data.user.role || 'Admin')
    localStorage.setItem('clientos_user_email', data.user.email)
    localStorage.setItem('clientos_user_business', data.user.businessName)
    return data
  },

  logout: () => {
    localStorage.removeItem('clientos_token')
    window.location.href = '/login'
  },

  // Analytics & Dashboard
  getStats: async () => {
    const { data } = await apiInstance.get('/analytics/stats')
    return data
  },

  globalSearch: async (query: string) => {
    const { data } = await apiInstance.get(`/search?q=${query}`)
    return data
  },

  // Clients
  getClients: async (): Promise<Client[]> => {
    const { data } = await apiInstance.get('/clients')
    return data || []
  },
  
  createClient: async (client: Partial<Client>) => {
    const { data } = await apiInstance.post('/clients', client)
    return data
  },

  updateClient: async (id: string, updates: Partial<Client>) => {
    const { data } = await apiInstance.patch(`/clients/${id}`, updates)
    return data
  },

  deleteClient: async (id: string) => {
    const { data } = await apiInstance.delete(`/clients/${id}`)
    return data
  },

  // Projects
  getProjects: async (): Promise<Project[]> => {
    const { data } = await apiInstance.get('/projects')
    return data || []
  },

  createProject: async (project: Partial<Project>) => {
    const { data } = await apiInstance.post('/projects', project)
    return data
  },

  updateProject: async (id: string, updates: Partial<Project>) => {
    const { data } = await apiInstance.patch(`/projects/${id}`, updates)
    return data
  },

  deleteProject: async (id: string) => {
    const { data } = await apiInstance.delete(`/projects/${id}`)
    return data
  },

  // Tasks
  getTasks: async (): Promise<Task[]> => {
    const { data } = await apiInstance.get('/tasks')
    return data || []
  },

  createTask: async (task: Partial<Task>) => {
    const { data } = await apiInstance.post('/tasks', task)
    return data
  },

  updateTask: async (id: string, updates: Partial<Task>) => {
    const { data } = await apiInstance.patch(`/tasks/${id}`, updates)
    return data
  },

  deleteTask: async (id: string) => {
    const { data } = await apiInstance.delete(`/tasks/${id}`)
    return data
  },

  // Files
  getFiles: async (): Promise<File[]> => {
    const { data } = await apiInstance.get('/files')
    return data || []
  },

  uploadFile: async (fileData: Partial<File>) => {
    const { data } = await apiInstance.post('/files', fileData)
    return data
  },

  deleteFile: async (id: string) => {
    const { data } = await apiInstance.delete(`/files/${id}`)
    return data
  },

  // Invoices
  getInvoices: async (): Promise<Invoice[]> => {
    const { data } = await apiInstance.get('/invoices')
    return data || []
  },

  createInvoice: async (invoice: Partial<Invoice>) => {
    const { data } = await apiInstance.post('/invoices', invoice)
    return data
  },

  markInvoicePaid: async (id: string) => {
    const { data } = await apiInstance.patch(`/invoices/${id}/pay`)
    return data
  },

  // Activities
  getActivities: async (): Promise<ActivityLog[]> => {
    const { data } = await apiInstance.get('/activities')
    return data || []
  },

  // Team Management
  getTeam: async () => {
    const { data } = await apiInstance.get('/team')
    return data || []
  },

  addTeamMember: async (member: { email: string; role: string; password?: string }) => {
    const { data } = await apiInstance.post('/team', member)
    return data
  },

  deleteTeamMember: async (id: string) => {
    const { data } = await apiInstance.delete(`/team/${id}`)
    return data
  }
}
