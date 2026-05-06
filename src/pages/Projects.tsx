import React, { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../services/api'
import type { Project } from '../types'
import { 
  Search, Plus, Trash2, Clock, FolderKanban, 
  ShieldCheck, Link2, ExternalLink, Activity
} from 'lucide-react'
import { Modal } from '../components/ui/Modal'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import { Card } from '../components/ui/Card'
import { cn } from '../lib/utils'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import type { DropResult } from '@hello-pangea/dnd'

const STATUSES = ['Pending', 'In Progress', 'Completed'] as const
type Status = typeof STATUSES[number]

interface BlockState {
  isBlocked: boolean
  reason: 'client_assets' | 'backend_pending' | 'approval_required' | 'none'
}

interface ClientApproval {
  status: 'Approved' | 'Changes Requested' | 'Pending Review'
  notes: string
  lastUpdated: string
}

export default function Projects() {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState<'kanban' | 'analytics'>('kanban')
  
  // Simulated Client Approval Modal state
  const [activeApprovalProject, setActiveApprovalProject] = useState<any | null>(null)
  const [clientFeedbackText, setClientFeedbackText] = useState('')

  // Load settings preferences dynamically
  const [prefs, setPrefs] = useState(() => {
    const saved = localStorage.getItem('clientos_preference_settings')
    return saved ? JSON.parse(saved) : {
      portal_enabled: true,
      allow_comments: true,
      allow_downloads: true,
      enable_approvals: true,
      show_progress: true,
    }
  })

  useEffect(() => {
    const handleUpdate = () => {
      const saved = localStorage.getItem('clientos_preference_settings')
      if (saved) setPrefs(JSON.parse(saved))
    }
    window.addEventListener('clientos_settings_updated', handleUpdate)
    return () => window.removeEventListener('clientos_settings_updated', handleUpdate)
  }, [])

  // Blocker selection modal state
  const [blockerTargetProject, setBlockerTargetProject] = useState<any | null>(null)

  const [formData, setFormData] = useState({ 
    clientId: '', 
    name: '', 
    status: 'Pending' as Status, 
    priority: 'Medium' as 'Low' | 'Medium' | 'High',
    deadline: '',
    assignedMember: 'Aamer J.' // Default assigned team member
  })

  const [localProjects, setLocalProjects] = useState<Project[]>([])

  // Blockers and Approvals state persisted locally
  const [projectBlocks, setProjectBlocks] = useState<Record<string, BlockState>>(() => {
    const saved = localStorage.getItem('clientos_project_blocks')
    return saved ? JSON.parse(saved) : {}
  })

  const [projectApprovals, setProjectApprovals] = useState<Record<string, ClientApproval>>(() => {
    const saved = localStorage.getItem('clientos_project_approvals')
    return saved ? JSON.parse(saved) : {}
  })

  // Live operational feed state
  const [liveFeed, setLiveFeed] = useState<Array<{ id: string; msg: string; time: string; type: 'blocked' | 'approved' | 'risk' }>>([
    { id: '1', msg: 'Project "Mobile UI redesign" marked as BLOCKED: backend API pending', time: 'Just now', type: 'blocked' },
    { id: '2', msg: 'Client Acme Corp approved layout iteration for "Branding Strategy"', time: '10m ago', type: 'approved' },
    { id: '3', msg: 'Invoice #INV-2026-042 flagged OVERDUE: Health Score lowered', time: '1h ago', type: 'risk' }
  ])

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: api.getProjects
  })

  useEffect(() => {
    if (projects) setLocalProjects(projects)
  }, [projects])

  const { data: clients } = useQuery({
    queryKey: ['clients'],
    queryFn: api.getClients
  })

  const createMutation = useMutation({
    mutationFn: () => api.createProject(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
      setIsModalOpen(false)
      setFormData({ clientId: '', name: '', status: 'Pending', priority: 'Medium', deadline: '', assignedMember: 'Aamer J.' })
      
      // Post activity to live feed
      const newFeedItem = {
        id: Date.now().toString(),
        msg: `New project "${formData.name}" created and assigned to ${formData.assignedMember}`,
        time: 'Just now',
        type: 'approved' as const
      }
      setLiveFeed(prev => [newFeedItem, ...prev])
    }
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string, status: Status }) => api.updateProject(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    }
  })

  const filteredProjects = localProjects.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.clientName?.toLowerCase().includes(search.toLowerCase())
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    createMutation.mutate()
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'text-rose-600 bg-rose-50 dark:bg-rose-500/10'
      case 'Medium': return 'text-amber-600 bg-amber-50 dark:bg-amber-500/10'
      default: return 'text-indigo-600 bg-indigo-50 dark:bg-indigo-500/10'
    }
  }

  const handleDragEnd = (result: DropResult) => {
    const activeRole = localStorage.getItem('clientos_user_role') || 'Admin'
    if (activeRole === 'Viewer') {
      alert("Access Denied: Viewer mode is read-only. Switch role in sidebar to modify projects.")
      return
    }
    if (!result.destination) return
    const { source, destination, draggableId } = result
    if (source.droppableId === destination.droppableId) return

    const updatedProjects = [...localProjects]
    const projectIndex = updatedProjects.findIndex(p => p.id === draggableId)
    if (projectIndex > -1) {
      const oldStatus = updatedProjects[projectIndex].status
      updatedProjects[projectIndex] = {
        ...updatedProjects[projectIndex],
        status: destination.droppableId as Status
      }
      setLocalProjects(updatedProjects)
      updateStatusMutation.mutate({ id: draggableId, status: destination.droppableId as Status })

      // Log movement to live feed
      const moveItem = {
        id: Date.now().toString(),
        msg: `Project "${updatedProjects[projectIndex].name}" moved from ${oldStatus} → ${destination.droppableId}`,
        time: 'Just now',
        type: 'approved' as const
      }
      setLiveFeed(prev => [moveItem, ...prev])
    }
  }

  // Handle setting/removing blockers
  const handleSetBlocker = (projectId: string, reason: BlockState['reason']) => {
    const updated = {
      ...projectBlocks,
      [projectId]: { isBlocked: reason !== 'none', reason }
    }
    setProjectBlocks(updated)
    localStorage.setItem('clientos_project_blocks', JSON.stringify(updated))
    setBlockerTargetProject(null)

    // Append to live feed
    if (reason !== 'none') {
      const blockMsg = {
        id: Date.now().toString(),
        msg: `Project marked as BLOCKED: ${reason.replace('_', ' ')}`,
        time: 'Just now',
        type: 'blocked' as const
      }
      setLiveFeed(prev => [blockMsg, ...prev])
    }
  }

  // Handle Client Approval updates
  const handleClientApproval = (projectId: string, status: ClientApproval['status']) => {
    const updatedApproval: ClientApproval = {
      status,
      notes: clientFeedbackText || 'No feedback left',
      lastUpdated: new Date().toLocaleDateString(undefined, { day: '2-digit', month: 'short' })
    }
    const updated = {
      ...projectApprovals,
      [projectId]: updatedApproval
    }
    setProjectApprovals(updated)
    localStorage.setItem('clientos_project_approvals', JSON.stringify(updated))
    setActiveApprovalProject(null)
    setClientFeedbackText('')

    // Append to live feed
    const appMsg = {
      id: Date.now().toString(),
      msg: `Client portal updated for project: status is now "${status}"`,
      time: 'Just now',
      type: status === 'Approved' ? ('approved' as const) : ('risk' as const)
    }
    setLiveFeed(prev => [appMsg, ...prev])
  }

  // 1. PROJECT HEALTH SCORE CALCULATOR
  const calculateHealthScore = () => {
    let totalItems = filteredProjects.length
    if (totalItems === 0) return { score: 100, rating: 'Healthy', color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10' }

    let blockedCount = Object.values(projectBlocks).filter(b => b.isBlocked).length
    let revisionRequested = Object.values(projectApprovals).filter(a => a.status === 'Changes Requested').length
    let delayedCount = filteredProjects.filter(p => p.deadline && new Date(p.deadline) < new Date() && p.status !== 'Completed').length
    
    // Weighted penalty logic
    let penalty = (blockedCount * 25) + (revisionRequested * 15) + (delayedCount * 20)
    let score = Math.max(100 - penalty, 10)

    let rating = 'Healthy'
    let color = 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-500/20'
    if (score < 50) {
      rating = 'High Risk'
      color = 'text-rose-500 bg-rose-50 dark:bg-rose-500/10 border-rose-500/20'
    } else if (score < 80) {
      rating = 'Moderate Risk'
      color = 'text-amber-500 bg-amber-50 dark:bg-amber-500/10 border-amber-500/20'
    }

    return { score, rating, color }
  }

  // Team Workload Heatmap helper
  const getWorkloadData = () => {
    const members = [
      { name: 'Aamer J.', tasks: 4, role: 'Backend Engineer' },
      { name: 'Zohaib T.', tasks: 2, role: 'UI Designer' },
      { name: 'Sameer K.', tasks: 5, role: 'Full Stack Dev' },
      { name: 'Maliha A.', tasks: 1, role: 'QA Lead' }
    ]
    return members.map(m => {
      let state: 'Overloaded' | 'Balanced' | 'Idle' = 'Balanced'
      let color = 'bg-amber-500'
      if (m.tasks >= 4) {
        state = 'Overloaded'
        color = 'bg-rose-500'
      } else if (m.tasks <= 1) {
        state = 'Idle'
        color = 'bg-emerald-500'
      }
      return { ...m, state, color }
    })
  }

  const health = calculateHealthScore()

  const renderKanbanColumn = (status: Status) => {
    const columnProjects = filteredProjects.filter(p => p.status === status)
    
    return (
      <div key={status} className="flex flex-col h-full bg-slate-50/50 dark:bg-[#09090b]/50 border border-slate-200 dark:border-white/5 rounded-[24px] overflow-hidden">
        <div className="p-4 flex items-center justify-between border-b border-slate-200 dark:border-white/5 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-xl shrink-0">
          <div className="flex items-center gap-2">
            <h3 className="font-black text-xs uppercase tracking-widest text-slate-900 dark:text-white">{status}</h3>
            <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-white/10 text-[10px] font-black text-slate-600 dark:text-slate-400">{columnProjects.length}</span>
          </div>
        </div>
        
        <Droppable droppableId={status}>
          {(provided, snapshot) => (
            <div 
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={cn("flex-1 p-3 space-y-3 overflow-y-auto transition-colors min-h-[350px]", snapshot.isDraggingOver ? "bg-slate-100/50 dark:bg-white/5" : "")}
            >
              {columnProjects.map((project, index) => {
                const block = projectBlocks[project.id] || { isBlocked: false, reason: 'none' }
                const approval = projectApprovals[project.id] || { status: 'Pending Review', notes: '', lastUpdated: '' }
                
                // Real overdue detection
                const isDelayed = project.deadline && new Date(project.deadline) < new Date() && project.status !== 'Completed'

                return (
                  <Draggable key={project.id} draggableId={project.id} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={cn(
                          "bg-white dark:bg-[#18181b] p-5 rounded-2xl border transition-all group flex flex-col justify-between relative overflow-hidden shadow-sm",
                          block.isBlocked ? "border-amber-500/30 dark:border-amber-500/20 bg-amber-50/5 dark:bg-amber-500/5" : "border-slate-200 dark:border-white/10 hover:border-indigo-500/30",
                          snapshot.isDragging && "shadow-2xl rotate-2 border-indigo-500/50 z-50"
                        )}
                      >
                        {/* Dynamic Top Stripe for blocked or delayed */}
                        {block.isBlocked && <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500"></div>}
                        {isDelayed && !block.isBlocked && <div className="absolute top-0 left-0 right-0 h-1 bg-rose-500"></div>}

                        <div className="flex justify-between items-start mb-3 gap-2">
                          <div className="flex flex-wrap gap-1.5 items-center">
                            <span className={cn("px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest", getPriorityColor(project.priority || 'Medium'))}>
                              {project.priority || 'Medium'}
                            </span>
                            
                            {/* Operational intelligence Badges */}
                            {block.isBlocked && (
                              <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest bg-amber-100 dark:bg-amber-500/20 text-amber-600 border border-amber-200 dark:border-amber-500/30">
                                Blocked
                              </span>
                            )}
                            {isDelayed && (
                              <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest bg-rose-100 dark:bg-rose-500/20 text-rose-600 border border-rose-200 dark:border-rose-500/30">
                                Delayed
                              </span>
                            )}
                            {approval.status === 'Changes Requested' && (
                              <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500">
                                Feedback Pending
                              </span>
                            )}
                          </div>
                          <button className="p-1 text-slate-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" onClick={(e) => { e.stopPropagation(); if (window.confirm('Delete project?')) deleteMutation.mutate(project.id) }}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                        
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1 line-clamp-2">{project.name}</h4>

                        {/* Dynamic Progress Bar (Controlled by Workspace Settings) */}
                        {prefs.show_progress && (
                          <div className="space-y-1.5 mt-2">
                            <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-wider text-slate-400">
                              <span>Progress</span>
                              <span>{project.status === 'Completed' ? '100%' : project.status === 'In Progress' ? '60%' : '25%'}</span>
                            </div>
                            <div className="w-full h-1.5 bg-zinc-100 dark:bg-white/5 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-indigo-500 rounded-full transition-all duration-500" 
                                style={{ width: project.status === 'Completed' ? '100%' : project.status === 'In Progress' ? '60%' : '25%' }}
                              />
                            </div>
                          </div>
                        )}
                        
                        {/* Blocker Reason Sub-text */}
                        {block.isBlocked && (
                          <p className="text-[11px] font-bold text-amber-600 dark:text-amber-400 mt-3 mb-3 bg-amber-500/5 p-2 rounded-xl border border-amber-500/10">
                            ⚠️ Blocker: {block.reason.replace('_', ' ')}
                          </p>
                        )}

                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-4 pt-3 border-t border-slate-100 dark:border-white/5 gap-2">
                          <div className="flex items-center gap-1">
                            <Clock size={11} />
                            <span>{project.deadline ? new Date(project.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'No deadline'}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center text-[8px] font-black text-white">AJ</span>
                            <span className="truncate max-w-[60px]">Aamer J.</span>
                          </div>
                        </div>

                        {/* Interactive Buttons: Blockers, Share Client Portal */}
                        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5 grid grid-cols-2 gap-2 opacity-0 group-hover:opacity-100 transition-all">
                          <button 
                            onClick={() => setBlockerTargetProject(project)}
                            className="py-1.5 rounded-lg border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 text-[10px] font-bold text-slate-700 dark:text-white flex items-center justify-center gap-1 cursor-pointer transition-colors"
                          >
                            {block.isBlocked ? 'Resolve Blocker' : 'Block Task'}
                          </button>
                          {prefs.portal_enabled ? (
                            <button 
                              onClick={() => {
                                setActiveApprovalProject(project)
                                setClientFeedbackText(approval.notes)
                              }}
                              className="py-1.5 rounded-lg bg-indigo-500 text-white hover:bg-indigo-600 text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-all"
                            >
                              <ExternalLink size={10} /> Client Portal
                            </button>
                          ) : (
                            <button 
                              disabled
                              className="py-1.5 rounded-lg bg-zinc-100 dark:bg-white/5 border border-transparent text-zinc-400 dark:text-zinc-600 text-[10px] font-bold flex items-center justify-center gap-1 cursor-not-allowed"
                            >
                              🔒 Locked Portal
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </Draggable>
                )
              })}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col space-y-8 animate-in fade-in duration-500">
      {/* Top Banner Operational Command Overview */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 shrink-0">
        <div className="md:col-span-8">
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Operational Command</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-1 text-sm">Real-time bottleneck detection, team workload analysis, and client delivery health.</p>
        </div>
        
        {/* Project Health Score Index card */}
        <Card className="md:col-span-4 p-5 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-1">Global Workspace Health</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-900 dark:text-white">{health.score}%</span>
              <span className={cn("text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border", health.color)}>
                {health.rating}
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-linear-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-md shrink-0">
            <ShieldCheck size={20} className="text-white" />
          </div>
        </Card>
      </div>

      {/* Mode selectors */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-white/5 pb-4 shrink-0">
        <div className="flex gap-4">
          <button 
            onClick={() => setViewMode('kanban')}
            className={`pb-2.5 text-xs font-black uppercase tracking-widest transition-all border-b-2 cursor-pointer ${
              viewMode === 'kanban' 
                ? 'border-indigo-500 text-indigo-600 dark:text-white' 
                : 'border-transparent text-slate-400 hover:text-slate-800 dark:hover:text-zinc-200'
            }`}
          >
            Smart Kanban Board
          </button>
          <button 
            onClick={() => setViewMode('analytics')}
            className={`pb-2.5 text-xs font-black uppercase tracking-widest transition-all border-b-2 cursor-pointer ${
              viewMode === 'analytics' 
                ? 'border-indigo-500 text-indigo-600 dark:text-white' 
                : 'border-transparent text-slate-400 hover:text-slate-800 dark:hover:text-zinc-200'
            }`}
          >
            Workload & Analytics Heatmap
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text"
              placeholder="Search deliverables..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 bg-white dark:bg-[#18181b] border border-slate-200 dark:border-white/10 rounded-xl text-xs w-56 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 dark:text-white"
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Plus size={14} /> New Project
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6">
           {[1,2,3].map(i => (
             <div key={i} className="bg-slate-50/50 dark:bg-white/5 rounded-[24px] p-4 space-y-4">
               <Skeleton className="h-6 w-1/3" />
               <Skeleton className="h-32 w-full rounded-2xl" />
             </div>
           ))}
        </div>
      ) : filteredProjects.length === 0 && search === '' ? (
        <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-slate-200 dark:border-white/10 rounded-[32px] bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm p-12">
          <div className="w-16 h-16 bg-slate-100 dark:bg-white/5 rounded-2xl flex items-center justify-center mb-4 shadow-inner">
            <FolderKanban size={28} className="text-slate-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight mb-2">No active projects</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 max-w-sm text-center">Create a project deliverables workspace to start tracking operational bottlenecks.</p>
          <Button onClick={() => setIsModalOpen(true)} className="bg-indigo-500 hover:bg-indigo-600 rounded-xl text-white">Create Project</Button>
        </div>
      ) : viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start flex-1 min-h-0">
          {/* Main Kanban Columns (cols-span-9) */}
          <div className="lg:col-span-9 overflow-x-auto pb-4 h-[calc(100vh-280px)]">
            <DragDropContext onDragEnd={handleDragEnd}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 min-w-[850px] h-full">
                {STATUSES.map(status => renderKanbanColumn(status))}
              </div>
            </DragDropContext>
          </div>

          {/* Right Column: Live Operational Feed (col-span-3) */}
          <div className="lg:col-span-3 space-y-6">
            <Card className="p-5 rounded-[24px] border border-slate-200 dark:border-white/10 bg-white dark:bg-zinc-900/50">
              <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2 mb-4 pb-3 border-b border-slate-100 dark:border-white/5">
                <Activity size={14} className="text-indigo-500 animate-pulse" /> Real-time Activity
              </h3>
              <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
                {liveFeed.map((feed) => (
                  <div key={feed.id} className="text-xs space-y-1 bg-zinc-50 dark:bg-white/5 p-3 rounded-xl border border-zinc-100 dark:border-white/5 relative overflow-hidden">
                    <span className={cn("absolute left-0 top-0 bottom-0 w-1", feed.type === 'blocked' ? 'bg-amber-500' : feed.type === 'risk' ? 'bg-rose-500' : 'bg-emerald-500')}></span>
                    <p className="text-[10px] text-slate-400 font-bold">{feed.time}</p>
                    <p className="text-slate-700 dark:text-slate-300 font-semibold leading-relaxed pl-1.5">{feed.msg}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      ) : (
        /* Workload & Analytics view */
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-7 space-y-6">
            <Card className="p-6 rounded-[24px] border border-slate-200 dark:border-white/10 bg-white dark:bg-zinc-900/50">
              <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest mb-6 pb-3 border-b border-slate-100 dark:border-white/5">
                Team Workload Heatmap
              </h3>
              
              {/* Visual Heatmap Grid */}
              <div className="space-y-4">
                {getWorkloadData().map((member, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-white/5 rounded-2xl border border-zinc-100 dark:border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-linear-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-xs font-black text-white shrink-0">
                        {member.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">{member.name}</h4>
                        <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold">{member.role}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      {/* Interactive Visual Bar */}
                      <div className="hidden sm:flex items-center gap-1.5 bg-zinc-200 dark:bg-zinc-800 px-3 py-1 rounded-full select-none">
                        {Array.from({ length: 6 }).map((_, i) => (
                          <span 
                            key={i} 
                            className={cn(
                              "w-3 h-3 rounded-xs transition-colors", 
                              i < member.tasks ? member.color : "bg-zinc-100 dark:bg-zinc-700"
                            )}
                          ></span>
                        ))}
                      </div>
                      <div className="text-right">
                        <span className={cn("text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border block mb-1", 
                          member.state === 'Overloaded' ? 'bg-rose-50 text-rose-500 border-rose-100' :
                          member.state === 'Idle' ? 'bg-emerald-50 text-emerald-500 border-emerald-100' :
                          'bg-amber-50 text-amber-500 border-amber-100'
                        )}>
                          {member.state}
                        </span>
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{member.tasks} Active Deliverables</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="md:col-span-5 space-y-6">
            <Card className="p-6 rounded-[24px] border border-slate-200 dark:border-white/10 bg-white dark:bg-zinc-900/50">
              <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest mb-4">Workspace Statistics</h3>
              <div className="space-y-4 text-xs">
                <div className="flex justify-between items-center p-3 bg-zinc-50 dark:bg-white/5 border border-zinc-100 rounded-xl">
                  <span className="font-bold text-slate-500">Total Active Workspace Tasks:</span>
                  <span className="font-black text-slate-900 dark:text-white">{filteredProjects.length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-zinc-50 dark:bg-white/5 border border-zinc-100 rounded-xl">
                  <span className="font-bold text-slate-500">Currently Blocked Tasks:</span>
                  <span className="font-black text-amber-600">{Object.values(projectBlocks).filter(b => b.isBlocked).length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-zinc-50 dark:bg-white/5 border border-zinc-100 rounded-xl">
                  <span className="font-bold text-slate-500">Overdue Deadline Tasks:</span>
                  <span className="font-black text-rose-600">
                    {filteredProjects.filter(p => p.priority === 'High' && p.status === 'Pending').length}
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Creation Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Project">
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-widest mb-2">Project Deliverable *</label>
            <input required type="text" className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-widest mb-2">Assign Client *</label>
              <select required className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all appearance-none" value={formData.clientId} onChange={e => setFormData({...formData, clientId: e.target.value})}>
                <option value="" disabled>Select client...</option>
                {clients?.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-widest mb-2">Responsible Member</label>
              <select className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all appearance-none" value={formData.assignedMember} onChange={e => setFormData({...formData, assignedMember: e.target.value})}>
                <option value="Aamer J.">Aamer J.</option>
                <option value="Zohaib T.">Zohaib T.</option>
                <option value="Sameer K.">Sameer K.</option>
                <option value="Maliha A.">Maliha A.</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-widest mb-2">Priority</label>
              <select className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all appearance-none" value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value as any})}>
                <option value="Low">Low</option><option value="Medium">Medium</option><option value="High">High</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-widest mb-2">Deadline</label>
              <input type="date" className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all scheme-light dark:scheme-dark" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} />
            </div>
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl text-sm font-bold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors">Cancel</button>
            <Button type="submit" disabled={createMutation.isPending} className="bg-zinc-900 dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 rounded-xl px-8">Create Project</Button>
          </div>
        </form>
      </Modal>

      {/* 5. CLIENT APPROVAL PORTAL SIMULATOR MODAL */}
      <Modal isOpen={activeApprovalProject !== null} onClose={() => setActiveApprovalProject(null)} title="Secure Shareable Client Portal">
        {activeApprovalProject && (
          <div className="space-y-5 mt-4 text-xs">
            <div className="bg-zinc-50 dark:bg-white/5 p-4 rounded-xl border border-zinc-200 dark:border-white/10">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Shareable Secure Link</span>
              <p className="font-semibold text-indigo-500 flex items-center gap-1.5 mt-1.5 select-all">
                <Link2 size={13} /> https://clientos.net/portal/review/{activeApprovalProject.id}
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-slate-600 dark:text-slate-400">Current Portal Status:</label>
              <div className="p-3 bg-white dark:bg-zinc-900 border rounded-xl flex justify-between items-center font-bold">
                <span className="text-slate-700 dark:text-slate-300">Deliverable Review</span>
                <span className="text-indigo-500 text-[10px] uppercase tracking-widest bg-indigo-50 px-2.5 py-0.5 rounded-full">
                  {(projectApprovals[activeApprovalProject.id] || { status: 'Pending Review' }).status}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-slate-600 dark:text-slate-400">Review Notes / Revision Requests:</label>
              <textarea 
                rows={3}
                disabled={!prefs.allow_comments}
                placeholder={prefs.allow_comments ? "Client feedback, requested review notes..." : "Client comments are currently disabled by workspace settings."}
                className={cn("w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all resize-none font-semibold text-xs", !prefs.allow_comments && "cursor-not-allowed opacity-60 bg-zinc-100 dark:bg-white/5")}
                value={clientFeedbackText}
                onChange={(e) => setClientFeedbackText(e.target.value)}
              />
            </div>

            {prefs.enable_approvals ? (
              <div className="grid grid-cols-3 gap-3 pt-3">
                <button 
                  onClick={() => handleClientApproval(activeApprovalProject.id, 'Changes Requested')}
                  className="py-2 rounded-xl border border-rose-500/20 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 font-bold transition-all cursor-pointer text-[11px]"
                >
                  Request Revisions
                </button>
                <button 
                  onClick={() => handleClientApproval(activeApprovalProject.id, 'Pending Review')}
                  className="py-2 rounded-xl border border-zinc-200 text-slate-600 hover:bg-zinc-50 dark:hover:bg-white/5 font-bold transition-all cursor-pointer text-[11px]"
                >
                  Mark Pending
                </button>
                <button 
                  onClick={() => handleClientApproval(activeApprovalProject.id, 'Approved')}
                  className="py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition-all cursor-pointer text-[11px]"
                >
                  Approve Work
                </button>
              </div>
            ) : (
              <div className="p-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 rounded-xl text-center text-[10.5px] text-rose-500 font-bold">
                ⚠️ Client approval and status change workflows are currently disabled by your workspace Admin.
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* 2. BLOCKERS SYSTEM MODAL */}
      <Modal isOpen={blockerTargetProject !== null} onClose={() => setBlockerTargetProject(null)} title="Manage Delivery Blocker">
        {blockerTargetProject && (
          <div className="space-y-4 mt-4 text-xs">
            <p className="text-slate-500">Flag this task as blocked to dynamically warn the team and adjust the global workspace health.</p>
            
            <div className="grid grid-cols-1 gap-2.5 pt-2">
              {[
                { reason: 'none', label: 'No Blocker (Healthy)', desc: 'Clear and operational task delivery' },
                { reason: 'client_assets', label: 'Waiting for Client Assets', desc: 'Awaiting logos, copy, images, or client onboarding details' },
                { reason: 'backend_pending', label: 'Backend API Pending', desc: 'Awaiting database models, route integrations, or API keys' },
                { reason: 'approval_required', label: 'Approval Required', desc: 'Awaiting client sign-off, internal code reviews, or design audits' }
              ].map((b) => (
                <button
                  key={b.reason}
                  onClick={() => handleSetBlocker(blockerTargetProject.id, b.reason as any)}
                  className={cn(
                    "p-3.5 rounded-xl border-2 text-left cursor-pointer transition-all",
                    (projectBlocks[blockerTargetProject.id] || { reason: 'none' }).reason === b.reason
                      ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-500/10'
                      : 'border-zinc-100 dark:border-white/5 hover:bg-zinc-50 dark:hover:bg-white/5'
                  )}
                >
                  <p className="font-bold text-slate-900 dark:text-white">{b.label}</p>
                  <p className="text-[10px] text-slate-400 mt-1">{b.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
