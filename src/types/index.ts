export interface Client {
  id: string
  name: string
  email: string
  phone: string
  company: string
  notes: string
  createdAt: string
}

export interface Project {
  id: string
  clientId: string
  clientName: string
  company: string
  name: string
  status: 'Pending' | 'In Progress' | 'Completed'
  priority: 'Low' | 'Medium' | 'High'
  deadline: string
  createdAt: string
}

export interface Task {
  id: string
  projectId: string
  projectName: string
  title: string
  dueDate: string
  priority: 'Low' | 'Medium' | 'High'
  status: 'Pending' | 'Completed'
  createdAt: string
}

export interface ActivityLog {
  id: string
  clientId?: string
  clientName?: string
  projectId?: string
  projectName?: string
  actionType: string
  description: string
  timestamp: string
}

export interface File {
  id: string
  projectId: string
  projectName: string
  name: string
  url: string
  type: string
  uploadedBy: string
  createdAt: string
}

export interface Invoice {
  id: string
  clientId: string
  clientName: string
  company: string
  amount: number
  dueDate: string
  status: 'Unpaid' | 'Paid'
  createdAt: string
}

export interface DashboardStats {
  totalClients: string
  activeProjects: string
  pendingTasks: string
  pendingRevenue: string
  unpaidInvoices: string
  clientsChange: string
  projectsChange: string
  tasksChange: string
  revenueChange: string
}
