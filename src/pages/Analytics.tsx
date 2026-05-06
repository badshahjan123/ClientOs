import React from 'react'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts'
import { 
  TrendingUp, 
  TrendingDown, 
  Download,
  Calendar,
  ArrowUpRight,
  Users,
  Zap,
  CheckCircle2
} from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { cn } from '../lib/utils'

const growthData = [
  { name: 'Week 1', projects: 45, prevProjects: 38 },
  { name: 'Week 2', projects: 52, prevProjects: 42 },
  { name: 'Week 3', projects: 48, prevProjects: 50 },
  { name: 'Week 4', projects: 61, prevProjects: 48 },
  { name: 'Week 5', projects: 55, prevProjects: 52 },
  { name: 'Week 6', projects: 67, prevProjects: 58 },
]

const clientTypes = [
  { name: 'New Clients', value: 400, color: '#6366f1' },
  { name: 'Active Retainers', value: 300, color: '#10b981' },
  { name: 'Potential Leads', value: 100, color: '#a1a1aa' },
]

const completionRateData = [
  { day: 'Mon', rate: 92 },
  { day: 'Tue', rate: 95 },
  { day: 'Wed', rate: 88 },
  { day: 'Thu', rate: 94 },
  { day: 'Fri', rate: 98 },
  { day: 'Sat', rate: 91 },
  { day: 'Sun', rate: 93 },
]

export const Analytics: React.FC = () => {
  return (
    <div className="max-w-[1600px] mx-auto space-y-10 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-zinc-900 dark:text-white tracking-tight">Analytics</h1>
          <p className="text-zinc-500 dark:text-zinc-400 font-medium">Deep dive into your workspace efficiency and client growth.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="h-11 px-5 rounded-xl bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/10 shadow-sm font-bold text-zinc-600 dark:text-zinc-300 gap-2 flex items-center hover:bg-zinc-50 dark:hover:bg-white/10 transition-all text-sm">
            <Calendar size={18} className="text-indigo-500" />
            May 2024
          </button>
          <Button className="h-11 px-6 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all font-bold gap-3 shadow-sm">
            <Download size={18} />
            Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Projects Growth Card */}
        <Card className="lg:col-span-8 rounded-[32px] p-8 border-zinc-200 dark:border-white/10 shadow-sm bg-white dark:bg-zinc-900/50 backdrop-blur-xl overflow-hidden">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white tracking-tight">Projects Growth</h3>
              <p className="text-zinc-500 dark:text-zinc-400 font-medium text-sm mt-1">Weekly comparison</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-indigo-500"></div>
                <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Current</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-700"></div>
                <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Previous</span>
              </div>
            </div>
          </div>
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={growthData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(228, 228, 231, 0.3)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#a1a1aa', fontSize: 12, fontWeight: 600 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#a1a1aa', fontSize: 12, fontWeight: 600 }} />
                <Tooltip cursor={{ fill: 'rgba(0,0,0,0.01)' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="projects" fill="#6366f1" radius={[8, 8, 0, 0]} barSize={24} />
                <Bar dataKey="prevProjects" fill="#e4e4e7" radius={[8, 8, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Client Composition */}
        <Card className="lg:col-span-4 rounded-[32px] p-8 border-zinc-200 dark:border-white/10 shadow-sm bg-white dark:bg-zinc-900/50 backdrop-blur-xl flex flex-col justify-between">
          <div>
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white tracking-tight">Client Base</h3>
            <p className="text-zinc-500 dark:text-zinc-400 font-medium text-sm mt-1">Segment distribution</p>
          </div>
          <div className="h-[220px] relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={clientTypes} innerRadius={60} outerRadius={85} paddingAngle={8} dataKey="value" stroke="none">
                  {clientTypes.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-zinc-900 dark:text-white">800</span>
              <span className="text-[9px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-widest">Total</span>
            </div>
          </div>
          <div className="space-y-3 mt-6">
            {clientTypes.map((type) => (
              <div key={type.name} className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 dark:bg-white/5 border border-zinc-200 dark:border-white/5">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: type.color }}></div>
                  <span className="text-xs font-bold text-zinc-600 dark:text-zinc-300">{type.name}</span>
                </div>
                <span className="text-sm font-bold text-zinc-900 dark:text-white">{((type.value / 800) * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Task Completion Success Rate */}
        <Card className="rounded-[32px] p-8 border-zinc-200 dark:border-white/10 shadow-sm bg-zinc-950 text-white relative">
          <h3 className="text-xl font-bold tracking-tight mb-8">Task Completion Rate</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={completionRateData}>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontWeight: 600, fontSize: 11 }} dy={10} />
                <YAxis hide />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                <Bar 
                  dataKey="rate" 
                  fill="#6366f1" 
                  radius={[8, 8, 8, 8]} 
                  barSize={24}
                  label={{ position: 'top', fill: '#6366f1', fontSize: 11, fontWeight: 700, offset: 12 }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Summary Stats Grid */}
        <div className="grid grid-cols-2 gap-5">
          {[
            { label: 'Avg Task Complete Time', value: '4.8h', change: '15% Faster', up: true, icon: Zap },
            { label: 'Active Retainer Rate', value: '38%', change: '4% Higher', up: true, icon: Users },
            { label: 'Project Success Rate', value: '98.5%', change: '0.5% Higher', up: true, icon: CheckCircle2 },
            { label: 'Average Client LTV', value: '$1,240', change: '$120 More', up: true, icon: ArrowUpRight },
          ].map((item, i) => (
            <Card key={i} className="rounded-[28px] p-6 border-zinc-200 dark:border-white/10 shadow-sm bg-white dark:bg-zinc-900/50 backdrop-blur-xl flex flex-col justify-between hover:scale-[1.02] transition-all cursor-pointer group">
              <div className="flex justify-between items-start">
                <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-white/5 text-zinc-500 dark:text-zinc-400 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                  <item.icon size={18} />
                </div>
                <div className={cn(
                  "flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest",
                  item.up ? "text-emerald-500" : "text-rose-500"
                )}>
                  {item.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {item.change.split(' ')[0]}
                </div>
              </div>
              <div className="mt-6">
                <h2 className="text-3xl font-bold text-zinc-900 dark:text-white tracking-tighter">{item.value}</h2>
                <p className="text-[9px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mt-1.5">{item.label}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
