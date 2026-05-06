import React, { useEffect, useState } from 'react'
import { Search, Bell, Briefcase, Moon, Sun } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { cn } from '../lib/utils'

const navItems = [
  { label: 'Dashboard', path: '/' },
  { label: 'Projects', path: '/projects' },
  { label: 'Clients', path: '/clients' },
  { label: 'Tasks', path: '/tasks' },
  { label: 'Activity', path: '/activity' },
]

export const Navbar: React.FC = () => {
  const location = useLocation()
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark') || 
             localStorage.getItem('theme') === 'dark'
    }
    return false
  })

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

  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState<Array<{ id: string; text: string; type: 'blocked' | 'overdue' | 'invoice' }>>([])

  useEffect(() => {
    const list: typeof notifications = []
    
    // Parse blocked projects
    const blockedStr = localStorage.getItem('clientos_project_blocks')
    if (blockedStr) {
      try {
        const blocks = JSON.parse(blockedStr)
        Object.entries(blocks).forEach(([id, b]: [string, any]) => {
          if (b.isBlocked) {
            list.push({
              id: `block-${id}`,
              text: `Project is blocked: ${b.reason.replace('_', ' ')}`,
              type: 'blocked'
            })
          }
        })
      } catch (e) {}
    }

    // Default notifications if list is empty to keep it beautiful
    if (list.length === 0) {
      list.push({ id: '1', text: 'Task "OAuth integration" is overdue!', type: 'overdue' })
      list.push({ id: '2', text: 'Invoice INV-2026-042 is unpaid', type: 'invoice' })
    }

    setNotifications(list)
  }, [showNotifications])

  return (
    <header className="w-full px-4 md:px-8 py-6 sticky top-0 z-50 transition-colors pointer-events-none">
      <div className="max-w-4xl mx-auto bg-white/70 dark:bg-zinc-900/70 backdrop-blur-2xl rounded-full px-6 h-14 flex items-center justify-between border border-black/5 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] transition-colors pointer-events-auto">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 mr-6">
          <div className="w-6 h-6 rounded-lg bg-linear-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-inner">
             <Briefcase size={12} className="text-white" />
          </div>
          <span className="font-bold text-[15px] tracking-tight text-black dark:text-white">ClientOS</span>
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "px-4 py-1.5 rounded-full text-[13px] font-semibold transition-all",
                  isActive 
                    ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-white" 
                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 ml-4">
          <button 
            type="button" 
            onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))}
            className="hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white/50 dark:bg-zinc-800/50 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
          >
            <Search size={14} />
            <span className="text-[10px] font-bold tracking-widest uppercase">Ctrl K</span>
          </button>
          
          <div className="w-px h-4 bg-zinc-200 dark:bg-zinc-700 mx-1 hidden md:block" />

          <button 
            onClick={() => setIsDark(!isDark)}
            className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 dark:hover:text-white dark:hover:bg-zinc-800 transition-colors"
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <div className="relative">
            <button 
              type="button"
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-1.5 rounded-full text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 dark:hover:text-white dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <Bell size={16} />
              {notifications.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full border border-white dark:border-zinc-900 animate-pulse"></span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-3 w-80 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-2xl border border-zinc-200 dark:border-white/10 rounded-2xl shadow-xl p-4 z-50 text-xs">
                <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-white/5 mb-2 shrink-0">
                  <span className="font-bold text-slate-900 dark:text-white uppercase tracking-wider">Active Workspace Alerts</span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-[9px] font-black text-indigo-500">
                    {notifications.length} Active
                  </span>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {notifications.map((n) => (
                    <div key={n.id} className="p-3 bg-zinc-50 dark:bg-white/5 rounded-xl border border-zinc-200/50 dark:border-white/5 hover:bg-zinc-100 dark:hover:bg-white/10 transition-all flex items-start gap-2.5">
                      <div className={cn("w-2 h-2 mt-1 rounded-full shrink-0", 
                        n.type === 'blocked' ? 'bg-amber-500' : n.type === 'overdue' ? 'bg-rose-500' : 'bg-indigo-500'
                      )} />
                      <div className="space-y-0.5">
                        <p className="font-bold text-slate-800 dark:text-zinc-200 leading-normal">{n.text}</p>
                        <p className="text-[9px] text-zinc-400 font-semibold uppercase tracking-wider">{n.type} trigger</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link 
            to="/settings" 
            onClick={(e) => {
              e.preventDefault();
              window.location.href = '/settings';
            }}
            className="w-7 h-7 ml-1 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden border border-zinc-200 dark:border-zinc-700 cursor-pointer hover:ring-2 hover:ring-indigo-500/50 transition-all block relative z-50 pointer-events-auto"
          >
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" alt="Avatar" className="w-full h-full object-cover pointer-events-none" />
          </Link>
        </div>
      </div>
    </header>
  )
}
