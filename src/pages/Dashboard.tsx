import React from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Users, 
  Folder, 
  CheckSquare, 
  DollarSign, 
  Activity as ActivityIcon,
  ChevronRight,
  TrendingUp,
  TrendingDown
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../services/api'
import { Skeleton } from '../components/ui/Skeleton'
import { cn } from '../lib/utils'

export const Dashboard: React.FC = () => {
  const navigate = useNavigate()
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: api.getStats,
    refetchInterval: 5000 
  })

  const getChange = (key: string) => {
    if (!stats) return '0%';
    if (key === 'totalClients') return stats.clientsChange || '0%';
    if (key === 'activeProjects') return stats.projectsChange || '0%';
    if (key === 'pendingTasks') return stats.tasksChange || '0%';
    return '0%';
  };

  const isUpTrend = (key: string) => {
    const changeVal = getChange(key);
    return !changeVal.startsWith('-');
  };

  const statCards = [
    { title: 'Total Clients', key: 'totalClients', icon: Users, color: 'text-emerald-500 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-500/10', path: '/clients' },
    { title: 'Active Projects', key: 'activeProjects', icon: Folder, color: 'text-indigo-500 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-500/10', path: '/projects' },
    { title: 'Pending Tasks', key: 'pendingTasks', icon: CheckSquare, color: 'text-rose-500 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-500/10', path: '/tasks' },
  ]

  return (
    <div className="min-h-[calc(100vh-64px)] p-6 lg:p-10 space-y-8 max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">Overview</h1>
          <p className="text-zinc-500 dark:text-zinc-300 font-medium mt-1 text-sm">Welcome back. Here is what's happening with your agency today.</p>
        </div>
        <div className="flex items-center gap-3">
           <button 
             onClick={() => navigate('/projects')}
             className="bg-indigo-500 hover:bg-indigo-600 text-white px-5 py-2.5 rounded-full text-sm font-bold shadow-sm transition-colors cursor-pointer"
           >
              New Project
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <div key={i} onClick={() => navigate(stat.path)} className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-2xl p-6 rounded-[24px] border border-black/5 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.3)] flex flex-col gap-4 group hover:border-black/10 dark:hover:border-white/20 hover:border-indigo-500/20 cursor-pointer transition-all hover:-translate-y-1">
             <div className="flex items-center justify-between">
               <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", stat.bg)}>
                  <stat.icon size={20} className={stat.color} />
               </div>
                <div className={cn("flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-full", isUpTrend(stat.key) ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" : "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400")}>
                  {isUpTrend(stat.key) ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {getChange(stat.key)}
                </div>
             </div>
             <div>
                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{stat.title}</p>
                {isLoading ? (
                  <Skeleton className="h-8 w-24 mt-2" />
                ) : (
                  <h3 className="text-3xl font-black text-zinc-900 dark:text-zinc-50 mt-1 tracking-tight">
                    {stats?.[stat.key] || '0'}
                  </h3>
                )}
             </div>
          </div>
        ))}

        {/* Dynamic Pending Revenue Widget */}
        <div 
          onClick={() => navigate('/invoices', { state: { filter: 'unpaid' } })}
          className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-2xl p-6 rounded-[24px] border border-black/5 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.3)] flex flex-col gap-4 group hover:border-black/10 dark:hover:border-white/20 hover:border-indigo-500/20 cursor-pointer transition-all hover:-translate-y-1 relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-amber-50 dark:bg-amber-500/10">
              <DollarSign size={20} className="text-amber-500 dark:text-amber-400" />
            </div>
            {!isLoading && parseFloat(stats?.pendingRevenue || '0') > 0 && (
              <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-amber-50 dark:bg-amber-500/20 text-amber-600 border border-amber-100 dark:border-amber-500/30 animate-pulse">
                Action Required
              </span>
            )}
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Pending Revenue</p>
            {isLoading ? (
              <Skeleton className="h-8 w-24 mt-2" />
            ) : parseFloat(stats?.pendingRevenue || '0') === 0 ? (
              <div className="mt-3 text-zinc-500 dark:text-zinc-400 text-sm font-bold">No pending invoices</div>
            ) : (
              <div className="mt-1">
                <h3 className="text-3xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">
                  ${parseFloat(stats?.pendingRevenue || '0').toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </h3>
                <p className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 mt-1 uppercase tracking-wider">
                  {stats?.unpaidInvoices || '0'} unpaid {parseInt(stats?.unpaidInvoices || '0') === 1 ? 'invoice' : 'invoices'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-2xl border border-black/5 dark:border-white/10 p-8 rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.3)]">
           <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-white/5 flex items-center justify-center">
                  <ActivityIcon size={18} className="text-slate-900 dark:text-white" />
                </div>
                <h3 className="font-bold text-zinc-900 dark:text-zinc-50 text-lg">Recent Activity</h3>
              </div>
              <button 
                onClick={() => navigate('/activity')}
                className="text-xs font-bold text-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center gap-1"
              >
                View all <ChevronRight size={14} />
              </button>
           </div>
           
           <div className="space-y-6">
             <div className="text-center py-12">
               <p className="text-zinc-500 dark:text-zinc-400 text-sm font-medium">Activity feed will be populated when you manage projects.</p>
             </div>
           </div>
        </div>

        {/* Unpaid Invoices Summary */}
        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-2xl border border-black/5 dark:border-white/10 p-8 rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.3)] flex flex-col">
           <div className="flex items-center justify-between mb-8">
              <h3 className="font-bold text-zinc-900 dark:text-zinc-50 text-lg">Pending Invoices</h3>
              <div className="px-3 py-1 bg-amber-50 dark:bg-amber-500/10 rounded-lg text-[9px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest">
                {stats?.unpaidInvoices || '0'} Unpaid
              </div>
           </div>
           
           <div className="space-y-4">
             <div className="text-center py-12 border border-dashed border-zinc-200 dark:border-white/10 rounded-2xl">
               <p className="text-zinc-500 dark:text-zinc-400 text-sm font-medium">No pending invoices.</p>
             </div>
           </div>

           <button 
             onClick={() => navigate('/invoices')}
             className="w-full mt-auto py-3 rounded-xl border border-zinc-200 dark:border-white/10 text-[13px] font-bold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors"
           >
             Manage Billing
           </button>
        </div>
      </div>
    </div>
  )
}
