import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../services/api'

import { Clock, CheckSquare, Folder, Receipt, FileUp, Zap, UserPlus } from 'lucide-react'
import { Skeleton } from '../components/ui/Skeleton'

export const Activity: React.FC = () => {
  const { data: activities, isLoading } = useQuery({
    queryKey: ['activities'],
    queryFn: api.getActivities,
    refetchInterval: 10000
  })

  const getIcon = (type: string) => {
    switch(type) {
      case 'Task Completed': return <CheckSquare size={16} className="text-rose-500" />
      case 'Project Created': return <Folder size={16} className="text-indigo-500" />
      case 'Invoice Created': return <Receipt size={16} className="text-amber-500" />
      case 'Invoice Paid': return <Receipt size={16} className="text-emerald-500" />
      case 'File Uploaded': return <FileUp size={16} className="text-blue-500" />
      case 'Client Added': return <UserPlus size={16} className="text-emerald-500" />
      default: return <Zap size={16} className="text-slate-500" />
    }
  }

  return (
    <div className="p-6 lg:p-10 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Activity Timeline</h1>
        <p className="text-slate-500 dark:text-slate-400 font-medium mt-1 text-sm">A complete historical ledger of all actions across your workspace.</p>
      </div>

      <div className="relative border-l-2 border-slate-100 dark:border-white/5 ml-6 space-y-8 pb-12">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="relative pl-8">
              <div className="absolute left-[-11px] top-1 w-5 h-5 rounded-full bg-slate-200 dark:bg-white/10" />
              <Skeleton className="h-6 w-1/3 mb-2" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))
        ) : activities?.length === 0 ? (
          <div className="pl-8 py-8 text-slate-500 dark:text-slate-400 text-sm">
            No activity recorded yet. Start managing clients and projects to build your timeline.
          </div>
        ) : (
          activities?.map((activity) => (
            <div key={activity.id} className="relative pl-8 group">
              <div className="absolute left-[-11px] top-1 w-[22px] h-[22px] rounded-full bg-white dark:bg-[#18181b] border-2 border-slate-100 dark:border-white/10 flex items-center justify-center group-hover:border-indigo-500 dark:group-hover:border-indigo-500 transition-colors">
                 <div className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600 group-hover:bg-indigo-500 transition-colors" />
              </div>
              
              <div className="bg-white dark:bg-[#18181b] border border-slate-200 dark:border-white/10 p-5 rounded-2xl shadow-sm group-hover:shadow-md group-hover:border-slate-300 dark:group-hover:border-white/20 transition-all">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div className="flex items-center gap-2">
                    {getIcon(activity.actionType)}
                    <span className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-white">
                      {activity.actionType}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400 dark:text-slate-500">
                    <Clock size={12} />
                    {activity.timestamp}
                  </div>
                </div>
                
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                  {activity.description}
                </p>

                {(activity.clientName || activity.projectName) && (
                  <div className="mt-3 flex items-center gap-3 pt-3 border-t border-slate-100 dark:border-white/5">
                    {activity.clientName && (
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-md">
                        {activity.clientName}
                      </span>
                    )}
                    {activity.projectName && (
                      <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.5 rounded-md">
                        {activity.projectName}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
