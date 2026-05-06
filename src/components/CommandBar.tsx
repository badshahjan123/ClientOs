import React, { useEffect, useState } from 'react'
import { Search, Folder, Users, CheckSquare, FileText, Receipt, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'

interface SearchResult {
  id: string
  name: string
  type: 'client' | 'project' | 'task'
}

export const CommandBar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<{clients: SearchResult[], projects: SearchResult[], tasks: SearchResult[]}>({
    clients: [], projects: [], tasks: []
  })
  const navigate = useNavigate()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setIsOpen((open) => !open)
      }
      if (e.key === 'Escape') {
        setIsOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    const fetchSearch = async () => {
      if (query.length > 1) {
        const data = await api.globalSearch(query)
        setResults(data)
      } else {
        setResults({ clients: [], projects: [], tasks: [] })
      }
    }
    const timeout = setTimeout(fetchSearch, 200)
    return () => clearTimeout(timeout)
  }, [query])

  if (!isOpen) return null

  const navigateTo = (path: string) => {
    navigate(path)
    setIsOpen(false)
    setQuery('')
  }

  return (
    <div className="fixed inset-0 z-100 flex items-start justify-center pt-[15vh]">
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={() => setIsOpen(false)}
      />
      
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#18181b] rounded-2xl shadow-2xl border border-slate-200 dark:border-white/10 overflow-hidden flex flex-col max-h-[70vh]">
        
        {/* Search Input */}
        <div className="flex items-center px-4 py-4 border-b border-slate-100 dark:border-white/5">
          <Search className="text-slate-400 dark:text-slate-500 w-5 h-5 mr-3" />
          <input 
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, clients, or tasks... (Ctrl+K)"
            className="flex-1 bg-transparent border-none outline-none text-slate-900 dark:text-slate-50 placeholder-slate-400 dark:placeholder-slate-500 text-lg"
            autoFocus
          />
          <div className="text-xs font-mono text-slate-400 dark:text-slate-500 px-2 py-1 bg-slate-100 dark:bg-white/5 rounded border border-slate-200 dark:border-white/10">ESC</div>
        </div>

        {/* Results / Navigation */}
        <div className="flex-1 overflow-y-auto p-2">
          
          {query.length > 1 ? (
            <div className="space-y-4 p-2">
              {results.projects?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2 px-2">Projects</h3>
                  {results.projects.map(p => (
                    <button key={p.id} onClick={() => navigateTo('/projects')} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 transition-colors text-left group">
                      <Folder size={16} className="text-indigo-500" />
                      <span className="flex-1 font-medium text-slate-700 dark:text-slate-300">{p.name}</span>
                      <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 text-slate-400 transition-opacity" />
                    </button>
                  ))}
                </div>
              )}
              {results.clients?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2 px-2">Clients</h3>
                  {results.clients.map(c => (
                    <button key={c.id} onClick={() => navigateTo('/clients')} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 transition-colors text-left group">
                      <Users size={16} className="text-emerald-500" />
                      <span className="flex-1 font-medium text-slate-700 dark:text-slate-300">{c.name}</span>
                      <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 text-slate-400 transition-opacity" />
                    </button>
                  ))}
                </div>
              )}
              {results.tasks?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2 px-2">Tasks</h3>
                  {results.tasks.map(t => (
                    <button key={t.id} onClick={() => navigateTo('/tasks')} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 transition-colors text-left group">
                      <CheckSquare size={16} className="text-rose-500" />
                      <span className="flex-1 font-medium text-slate-700 dark:text-slate-300">{t.name}</span>
                      <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 text-slate-400 transition-opacity" />
                    </button>
                  ))}
                </div>
              )}
              
              {results.projects?.length === 0 && results.clients?.length === 0 && results.tasks?.length === 0 && (
                <div className="py-8 text-center text-slate-500 dark:text-slate-400">
                  No results found for "{query}"
                </div>
              )}
            </div>
          ) : (
            <div className="p-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2 px-2">Quick Navigation</h3>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => navigateTo('/projects')} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 border border-transparent hover:border-slate-100 dark:hover:border-white/10 transition-all text-left">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                    <Folder size={16} />
                  </div>
                  <span className="font-medium text-slate-700 dark:text-slate-300">Projects</span>
                </button>
                <button onClick={() => navigateTo('/tasks')} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 border border-transparent hover:border-slate-100 dark:hover:border-white/10 transition-all text-left">
                  <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center text-rose-500">
                    <CheckSquare size={16} />
                  </div>
                  <span className="font-medium text-slate-700 dark:text-slate-300">Tasks</span>
                </button>
                <button onClick={() => navigateTo('/clients')} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 border border-transparent hover:border-slate-100 dark:hover:border-white/10 transition-all text-left">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                    <Users size={16} />
                  </div>
                  <span className="font-medium text-slate-700 dark:text-slate-300">Clients</span>
                </button>
                <button onClick={() => navigateTo('/invoices')} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 border border-transparent hover:border-slate-100 dark:hover:border-white/10 transition-all text-left">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center text-amber-500">
                    <Receipt size={16} />
                  </div>
                  <span className="font-medium text-slate-700 dark:text-slate-300">Invoices</span>
                </button>
                <button onClick={() => navigateTo('/activity')} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 border border-transparent hover:border-slate-100 dark:hover:border-white/10 transition-all text-left">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-blue-500">
                    <FileText size={16} />
                  </div>
                  <span className="font-medium text-slate-700 dark:text-slate-300">Activity</span>
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
