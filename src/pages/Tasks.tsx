import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../services/api'

import { CheckSquare, Search, Plus, Trash2, Calendar, Folder, Flag } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Modal } from '../components/ui/Modal'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import { cn } from '../lib/utils'

export default function Tasks() {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [formData, setFormData] = useState({ projectId: '', title: '', priority: 'Medium' as 'Low' | 'Medium' | 'High', dueDate: '' })

  const { data: tasks, isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: api.getTasks
  })

  const { data: projects } = useQuery({
    queryKey: ['projects'],
    queryFn: api.getProjects
  })

  const createMutation = useMutation({
    mutationFn: () => api.createTask(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
      setIsModalOpen(false)
      setFormData({ projectId: '', title: '', priority: 'Medium' as 'Low' | 'Medium' | 'High', dueDate: '' })
    }
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string, status: 'Pending' | 'Completed' }) => api.updateTask(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    }
  })

  const filteredTasks = tasks?.filter(t => 
    t.title.toLowerCase().includes(search.toLowerCase()) || 
    t.projectName?.toLowerCase().includes(search.toLowerCase())
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    createMutation.mutate()
  }

  const pendingTasks = filteredTasks?.filter(t => t.status === 'Pending')
  const completedTasks = filteredTasks?.filter(t => t.status === 'Completed')

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'text-rose-500'
      case 'Medium': return 'text-amber-500'
      case 'Low': return 'text-blue-500'
      default: return 'text-slate-400'
    }
  }

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Tasks</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-1 text-sm">Track deliverables, to-dos, and milestones.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-white dark:bg-[#18181b] border border-slate-200 dark:border-white/10 rounded-xl text-sm w-64 focus:outline-none focus:ring-2 focus:ring-rose-500/50 dark:text-white transition-all"
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-rose-500 hover:bg-rose-600 text-white px-5 py-2.5 rounded-full text-sm font-bold shadow-sm transition-colors flex items-center gap-2"
          >
            <Plus size={16} /> New Task
          </button>
        </div>
      </div>

      <div className="space-y-8">
        {/* Pending Tasks */}
        <div>
          <h2 className="text-sm font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
            To Do <span className="bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-full text-[10px]">{pendingTasks?.length || 0}</span>
          </h2>
          
          <div className="space-y-3">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)
            ) : pendingTasks?.length === 0 ? (
              <div className="py-12 text-center border border-dashed border-zinc-200 dark:border-white/10 rounded-2xl">
                <p className="text-zinc-500 dark:text-zinc-400 text-sm font-medium">All caught up! No pending tasks.</p>
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                {pendingTasks?.map(task => (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                    key={task.id} 
                    className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border border-black/5 dark:border-white/10 hover:border-black/10 dark:hover:border-white/20 p-4 rounded-2xl flex items-center gap-4 transition-colors group shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)]"
                  >
                    <button 
                      onClick={() => updateStatusMutation.mutate({ id: task.id, status: 'Completed' })}
                      className="w-6 h-6 rounded-md border-2 border-zinc-300 dark:border-zinc-600 flex items-center justify-center hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 transition-all"
                    >
                      <CheckSquare size={14} className="opacity-0 text-indigo-500 hover:opacity-100 scale-50 group-hover:scale-100 transition-all" />
                    </button>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-zinc-900 dark:text-white truncate">{task.title}</h3>
                      <div className="flex items-center gap-4 mt-1">
                        {task.projectName && (
                          <div className="flex items-center gap-1 text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
                            <Folder size={12} /> <span className="truncate max-w-[120px]">{task.projectName}</span>
                          </div>
                        )}
                        {task.dueDate && (
                          <div className={cn("flex items-center gap-1 text-[11px] font-bold", new Date(task.dueDate) < new Date() ? "text-rose-500" : "text-zinc-500 dark:text-zinc-400")}>
                            <Calendar size={12} /> {new Date(task.dueDate).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <Flag size={14} className={getPriorityColor(task.priority)} />
                      <button onClick={() => { if (window.confirm('Delete?')) deleteMutation.mutate(task.id) }} className="p-2 text-zinc-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* Completed Tasks */}
        {completedTasks && completedTasks.length > 0 && (
          <div>
            <h2 className="text-sm font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              Completed <span className="bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-full text-[10px]">{completedTasks.length}</span>
            </h2>
            <div className="space-y-3 opacity-60 hover:opacity-100 transition-opacity">
              <AnimatePresence mode="popLayout">
                {completedTasks.map(task => (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    key={task.id} 
                    className="bg-zinc-50 dark:bg-white/5 border border-black/5 dark:border-white/5 p-4 rounded-2xl flex items-center gap-4"
                  >
                    <button 
                      onClick={() => updateStatusMutation.mutate({ id: task.id, status: 'Pending' })}
                      className="w-6 h-6 rounded-md bg-indigo-500 border-2 border-indigo-500 flex items-center justify-center hover:bg-indigo-600 transition-colors"
                    >
                      <CheckSquare size={14} className="text-white" />
                    </button>
                    <div className="flex-1">
                      <h3 className="font-bold text-zinc-500 dark:text-zinc-400 line-through">{task.title}</h3>
                      <div className="flex items-center gap-4 mt-1">
                        {task.projectName && (
                          <div className="flex items-center gap-1 text-[11px] font-bold text-zinc-400 dark:text-zinc-500">
                            <Folder size={12} /> {task.projectName}
                          </div>
                        )}
                      </div>
                    </div>
                    <button onClick={() => deleteMutation.mutate(task.id)} className="p-2 text-zinc-400 hover:text-rose-500">
                      <Trash2 size={16} />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Task">
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest mb-2">Task Title *</label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-rose-500/50 outline-none dark:text-white transition-all"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest mb-2">Link to Project (Optional)</label>
            <select 
              className="w-full px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-rose-500/50 outline-none dark:text-white transition-all appearance-none"
              value={formData.projectId}
              onChange={e => setFormData({...formData, projectId: e.target.value})}
            >
              <option value="">No Project</option>
              {projects?.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest mb-2">Priority</label>
              <select 
                className="w-full px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-rose-500/50 outline-none dark:text-white transition-all appearance-none"
                value={formData.priority}
                onChange={e => setFormData({...formData, priority: e.target.value as 'Low' | 'Medium' | 'High'})}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest mb-2">Due Date</label>
              <input 
                type="date" 
                className="w-full px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-rose-500/50 outline-none dark:text-white transition-all scheme-light dark:scheme-dark"
                value={formData.dueDate}
                onChange={e => setFormData({...formData, dueDate: e.target.value})}
              />
            </div>
          </div>
          
          <div className="pt-4 flex justify-end gap-3">
            <button 
              type="button" 
              onClick={() => setIsModalOpen(false)}
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <Button type="submit" disabled={createMutation.isPending} className="bg-rose-500 hover:bg-rose-600 rounded-xl px-8">
              {createMutation.isPending ? 'Saving...' : 'Create Task'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
