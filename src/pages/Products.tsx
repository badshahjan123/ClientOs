import React, { useState } from 'react'
import { 
  Package, 
  Plus, 
  Search, 
  Filter, 
  LayoutGrid, 
  List, 
  AlertTriangle, 
  CheckCircle2, 
  Tag,
  ArrowRight
} from 'lucide-react'
import { Button } from '../components/ui/Button'
import { cn } from '../lib/utils'

const Products: React.FC = () => {
  const [view, setView] = useState<'grid' | 'list'>('grid')

  const stats = [
    { label: 'Total Products', value: '0', icon: Package, bg: 'bg-white' },
    { label: 'Low Stock', value: '0', icon: AlertTriangle, bg: 'bg-[#fff8e1]', accent: 'text-amber-600' },
    { label: 'Published', value: '0', icon: CheckCircle2, bg: 'bg-[#e2f1e8]', accent: 'text-emerald-600' },
    { label: 'Categories', value: '0', icon: Tag, bg: 'bg-[#e8eaf6]', accent: 'text-indigo-600' },
  ]

  return (
    <div className="min-h-screen bg-background p-4 lg:p-8">
      <div className="max-w-[1600px] mx-auto bg-white/40 backdrop-blur-md rounded-[48px] border border-white/50 p-6 lg:p-10 shadow-2xl space-y-10 animate-in fade-in zoom-in-95 duration-1000">
        
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-1">
             <h1 className="text-[34px] font-bold text-black tracking-tight leading-none flex items-center gap-3">
              Service Packages
              <div className="px-2 py-0.5 bg-black text-[#e2ff43] rounded-lg text-[9px] font-black uppercase tracking-widest shadow-sm">
                Retainers
              </div>
            </h1>
            <p className="text-slate-400 font-medium text-lg">Manage your agency products, project packages, and retainer plans.</p>
          </div>
          <Button className="h-14 px-8 rounded-[24px] bg-black text-[#e2ff43] hover:bg-slate-900 transition-all font-black uppercase tracking-widest text-[11px] gap-3 shadow-2xl">
            <Plus size={18} />
            Add Service Package
          </Button>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <div key={i} className={cn("p-6 rounded-[32px] border border-white shadow-sm flex flex-col justify-between h-[130px] transition-all hover:scale-105 group cursor-pointer", stat.bg)}>
              <div className="flex justify-between items-center">
                 <p className="text-[10px] font-bold text-black/40 uppercase tracking-[0.2em]">{stat.label}</p>
                 <stat.icon size={18} className={stat.accent || 'text-slate-400'} />
              </div>
              <p className="text-[32px] font-bold text-black tracking-tighter leading-none">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="flex flex-col md:flex-row gap-5 items-center justify-between bg-white/50 p-4 rounded-[32px] border border-white">
          <div className="relative w-full md:w-[450px]">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
            <input 
              placeholder="Search by SKU, name or tag..." 
              className="w-full pl-14 pr-6 h-14 bg-white border border-black/3 rounded-[24px] shadow-sm outline-none font-medium text-sm"
            />
          </div>
          <div className="flex items-center gap-3">
            <div className="flex bg-white rounded-2xl p-1 border border-black/3 shadow-sm">
              <button 
                onClick={() => setView('grid')}
                className={cn("p-3 rounded-xl transition-all", view === 'grid' ? "bg-black text-[#e2ff43]" : "text-slate-300 hover:text-slate-500")}
              >
                <LayoutGrid size={20} />
              </button>
              <button 
                onClick={() => setView('list')}
                className={cn("p-3 rounded-xl transition-all", view === 'list' ? "bg-black text-[#e2ff43]" : "text-slate-300 hover:text-slate-500")}
              >
                <List size={20} />
              </button>
            </div>
             <Button variant="secondary" className="h-14 px-8 rounded-[24px] font-black uppercase tracking-widest text-[10px] bg-white border-white text-slate-500 shadow-sm">
              <Filter size={18} className="text-[#e2ff43]" />
              Filter
            </Button>
          </div>
        </div>

        {/* Empty State / Content */}
        <div className="bg-white border border-white shadow-xl rounded-[40px] overflow-hidden py-32 text-center animate-in fade-in duration-700">
           <div className="w-24 h-24 bg-slate-50 rounded-[40px] mx-auto flex items-center justify-center mb-8 border border-black/3 relative">
              <Package size={48} className="text-slate-100" strokeWidth={1} />
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-[#e2ff43] rounded-xl flex items-center justify-center shadow-lg animate-bounce">
                <Plus size={16} className="text-black" strokeWidth={3} />
              </div>
           </div>
           <h3 className="text-[12px] font-black text-black uppercase tracking-[0.4em] mb-2">Packages Empty</h3>
           <p className="text-slate-400 font-bold text-xs max-w-[280px] mx-auto mb-10">Create pre-packaged agency services or monthly retainer offerings to bill clients rapidly.</p>
           <Button className="h-14 px-10 rounded-[24px] bg-black text-[#e2ff43] font-black uppercase tracking-widest text-[11px] shadow-2xl flex items-center gap-3 mx-auto group">
              Create Service Package
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
           </Button>
        </div>
      </div>
    </div>
  )
}

export default Products
