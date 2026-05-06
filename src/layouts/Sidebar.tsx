import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Briefcase, LayoutDashboard, FolderKanban, Users, CheckSquare, Activity, Receipt, ChevronLeft, ChevronRight, Search, Sun, Moon, Settings, Bell } from 'lucide-react'
import { cn } from '../lib/utils'
import { api } from '../services/api'

const navItems = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Projects', path: '/projects', icon: FolderKanban },
  { label: 'Clients', path: '/clients', icon: Users },
  { label: 'Tasks', path: '/tasks', icon: CheckSquare },
  { label: 'Invoices', path: '/invoices', icon: Receipt },
  { label: 'Activity', path: '/activity', icon: Activity },
  { label: 'Settings', path: '/settings', icon: Settings },
]

export const Sidebar: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const location = useLocation()
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark') || localStorage.getItem('theme') === 'dark'
    }
    return false
  })

  // Dynamic Workspace Intelligence Notification States
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState<any[]>([])

  useEffect(() => {
    const fetchRealAlerts = async () => {
      const savedPrefs = localStorage.getItem('clientos_preference_settings')
      const prefs = savedPrefs ? JSON.parse(savedPrefs) : {
        alert_overdue: true,
        alert_unpaid: true,
        alert_blocked: true,
        alert_approvals: true,
      }

      const list: any[] = []

      try {
        // 1. Overdue Tasks (Real Database Query)
        if (prefs.alert_overdue) {
          const tasksList = await api.getTasks()
          const overdueTasks = tasksList.filter((t: any) => {
            const isPastDue = t.dueDate && new Date(t.dueDate) < new Date()
            return t.status !== 'Completed' && (t.status === 'Overdue' || isPastDue)
          })
          overdueTasks.slice(0, 3).forEach((t: any) => {
            list.push({ id: `overdue-${t._id || t.id}`, text: `Task "${t.title || 'Unnamed'}" is overdue!`, type: 'delay' })
          })
        }

        // 2. Unpaid Invoices (Real Database Query)
        if (prefs.alert_unpaid) {
          const invoicesList = await api.getInvoices()
          const unpaidInvoices = invoicesList.filter((inv: any) => inv.status === 'Unpaid' || inv.status === 'Overdue')
          unpaidInvoices.slice(0, 3).forEach((inv: any) => {
            list.push({ id: `unpaid-${inv._id || inv.id}`, text: `Invoice ${inv.id || 'INV'} is unpaid!`, type: 'billing' })
          })
        }

        // 3. Blocked Projects (Real Database Query)
        if (prefs.alert_blocked) {
          const projectsList = await api.getProjects()
          const blockedProjects = projectsList.filter((p: any) => p.blockState?.isBlocked)
          blockedProjects.slice(0, 3).forEach((p: any) => {
            list.push({ id: `blocked-${p._id || p.id}`, text: `Project "${p.name}" is blocked: ${p.blockState?.reason || 'API rate limit'}`, type: 'blocker' })
          })
        }
      } catch (err) {}

      setNotifications(list)
    }

    fetchRealAlerts()
  }, [showNotifications])

  useEffect(() => {
    const root = window.document.documentElement
    if (isDark) {
      root.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      root.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [isDark])

  const userRole = localStorage.getItem('clientos_user_role') || 'Admin'
  const filteredNavItems = navItems.filter((item) => {
    if (userRole === 'Viewer' || userRole === 'Developer') {
      return ['Dashboard', 'Projects', 'Tasks', 'Activity'].includes(item.label)
    }
    if (userRole === 'Manager') {
      return ['Dashboard', 'Projects', 'Clients', 'Tasks', 'Activity'].includes(item.label)
    }
    return true
  })

  return (
    <motion.aside 
      animate={{ width: isCollapsed ? 80 : 260 }}
      transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
      className="h-screen bg-white/80 dark:bg-black/40 backdrop-blur-3xl border-r border-black/5 dark:border-white/10 flex flex-col relative z-50 shrink-0 shadow-2xl"
    >
      <div className="h-20 flex items-center px-6 border-b border-black/5 dark:border-white/5 shrink-0">
        <div className="flex items-center gap-3 overflow-hidden whitespace-nowrap">
          <div className="w-8 h-8 rounded-xl bg-linear-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shrink-0 shadow-inner">
             <Briefcase size={16} className="text-white" />
          </div>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.span 
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                className="font-bold text-[17px] tracking-tight text-zinc-900 dark:text-white"
              >
                ClientOS
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-7 w-6 h-6 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-full flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors z-10 shadow-sm"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-3 flex flex-col gap-1.5">
        {filteredNavItems.map((item) => {
          const isActive = location.pathname === item.path
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all relative group",
                isActive 
                  ? "text-indigo-600 dark:text-white bg-indigo-50/80 dark:bg-white/10 font-semibold" 
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-white/5 font-medium"
              )}
            >
              <item.icon size={18} className="shrink-0" />
              <AnimatePresence>
                {!isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    className="whitespace-nowrap text-[13px]"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {isActive && (
                <motion.div 
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl border-2 border-indigo-500/20 dark:border-white/20 pointer-events-none" 
                  transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
                />
              )}
            </Link>
          )
        })}
      </div>

      <div className="p-3 border-t border-black/5 dark:border-white/5 flex flex-col gap-2">
        <button 
          onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))}
          className={cn("flex items-center gap-3 px-3 py-2.5 rounded-xl text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors group", isCollapsed && "justify-center")}
        >
          <Search size={18} className="shrink-0" />
          {!isCollapsed && (
             <div className="flex items-center justify-between w-full">
               <span className="text-[13px] font-medium whitespace-nowrap">Search</span>
               <kbd className="hidden group-hover:inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-zinc-200 dark:bg-zinc-700 text-zinc-500 dark:text-zinc-300">Ctrl K</kbd>
             </div>
          )}
        </button>

        <button 
          onClick={() => setIsDark(!isDark)}
          className={cn("flex items-center gap-3 px-3 py-2.5 rounded-xl text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors", isCollapsed && "justify-center")}
        >
          {isDark ? <Moon size={18} className="shrink-0" /> : <Sun size={18} className="shrink-0" />}
          {!isCollapsed && <span className="text-[13px] font-medium whitespace-nowrap">{isDark ? 'Dark Mode' : 'Light Mode'}</span>}
        </button>

        <div className="relative">
          <button 
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            className={cn("w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors cursor-pointer", isCollapsed && "justify-center")}
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <Bell size={18} className="shrink-0" />
                {notifications.length > 0 && (
                  <span className="absolute top-0 right-0 w-1.5 h-1.5 bg-rose-500 rounded-full ring-2 ring-zinc-50 dark:ring-zinc-900 animate-pulse"></span>
                )}
              </div>
              {!isCollapsed && <span className="text-[13px] font-medium whitespace-nowrap">Intelligence Alerts</span>}
            </div>
            {!isCollapsed && notifications.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-500/10 text-rose-500 font-bold text-[9px] uppercase tracking-wider scale-95">
                {notifications.length}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className={cn(
                  "absolute left-0 mt-2 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-2xl border border-zinc-200 dark:border-white/10 rounded-2xl shadow-xl p-4 z-50 text-xs flex flex-col gap-2.5",
                  isCollapsed ? "w-64 left-16 bottom-0" : "w-full bottom-full mb-2"
                )}
              >
                <div className="flex items-center justify-between pb-2 border-b border-zinc-100 dark:border-white/5 shrink-0">
                  <span className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[10px]">Workspace Risks</span>
                  <span className="px-1.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-[9px] font-black text-indigo-500">
                    {notifications.length} Active
                  </span>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {notifications.length === 0 ? (
                    <p className="text-zinc-400 font-bold text-center py-4">All clear! No active workspace alerts.</p>
                  ) : (
                    notifications.map((n) => (
                      <div key={n.id} className="p-2.5 bg-zinc-50 dark:bg-white/5 rounded-xl border border-zinc-200/50 dark:border-white/5 flex items-start gap-2">
                        <div className={cn("w-1.5 h-1.5 mt-1.5 rounded-full shrink-0 animate-pulse", 
                          n.id === 'blocked' ? 'bg-amber-500' : n.id === 'overdue' ? 'bg-rose-500' : 'bg-indigo-500'
                        )} />
                        <div className="space-y-0.5">
                          <p className="font-bold text-slate-800 dark:text-zinc-200 leading-normal text-[10.5px]">{n.text}</p>
                          <p className="text-[9px] text-zinc-400 font-semibold uppercase tracking-wider">{n.type} trigger</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        {userRole === 'Admin' ? (
          <Link 
            to="/settings" 
            className="flex flex-col gap-2 mt-4 p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/50 dark:border-white/5 shadow-xs hover:bg-zinc-100 dark:hover:bg-zinc-800/80 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-indigo-500 shrink-0 overflow-hidden border border-indigo-500/20 shadow-xs flex items-center justify-center font-bold text-white text-xs group-hover:ring-2 group-hover:ring-indigo-500/50 transition-all">
                {localStorage.getItem('clientos_user_email')?.substring(0, 2).toUpperCase() || 'US'}
              </div>
              {!isCollapsed && (
                <div className="flex flex-col overflow-hidden whitespace-nowrap">
                  <span className="text-[12px] font-bold text-zinc-900 dark:text-white truncate max-w-[120px]">
                    {localStorage.getItem('clientos_user_email')?.split('@')[0] || 'Active User'}
                  </span>
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">Operational Identity</span>
                </div>
              )}
            </div>
            {!isCollapsed && (
              <div className="space-y-1 pt-1.5 border-t border-zinc-200/50 dark:border-white/5 mt-1">
                <label className="text-[9px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block">Active Workspace Role</label>
                <div className="text-[11px] font-bold text-indigo-500 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-1 rounded-lg text-center uppercase tracking-wider">
                  {userRole}
                </div>
              </div>
            )}
          </Link>
        ) : (
          <div className="flex flex-col gap-2 mt-4 p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/50 dark:border-white/5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-indigo-500 shrink-0 overflow-hidden border border-indigo-500/20 shadow-xs flex items-center justify-center font-bold text-white text-xs">
                {localStorage.getItem('clientos_user_email')?.substring(0, 2).toUpperCase() || 'US'}
              </div>
              {!isCollapsed && (
                <div className="flex flex-col overflow-hidden whitespace-nowrap">
                  <span className="text-[12px] font-bold text-zinc-900 dark:text-white truncate max-w-[120px]">
                    {localStorage.getItem('clientos_user_email')?.split('@')[0] || 'Active User'}
                  </span>
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">Operational Identity</span>
                </div>
              )}
            </div>
            {!isCollapsed && (
              <div className="space-y-1 pt-1.5 border-t border-zinc-200/50 dark:border-white/5 mt-1">
                <label className="text-[9px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest block">Active Workspace Role</label>
                <div className="text-[11px] font-bold text-indigo-500 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-1 rounded-lg text-center uppercase tracking-wider">
                  {userRole}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.aside>
  )
}
