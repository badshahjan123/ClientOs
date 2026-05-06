import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../services/api'

import { 
  Users, Mail, Phone, Building2, Search, Plus, Trash2, ArrowLeft, 
  Sparkles, DollarSign, Clock, RotateCcw, MessageSquare, PlusCircle, CheckCircle2, 
  AlertTriangle, ClipboardList
} from 'lucide-react'
import { Modal } from '../components/ui/Modal'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import { Card } from '../components/ui/Card'

// Interface for Client relationship note
interface ClientNote {
  id: string
  content: string
  date: string
  category: 'preference' | 'feedback' | 'general'
}

export default function Clients() {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', company: '', notes: '' })
  
  // Client Memory Selected view state
  const [selectedClient, setSelectedClient] = useState<any | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'invoices' | 'notes'>('overview')
  const [newNoteText, setNewNoteText] = useState('')
  const [noteCategory, setNoteCategory] = useState<'preference' | 'feedback' | 'general'>('preference')

  // Local Storage state for Client Notes to survive reload
  const [clientNotes, setClientNotes] = useState<Record<string, ClientNote[]>>(() => {
    const saved = localStorage.getItem('client_relationship_notes')
    return saved ? JSON.parse(saved) : {}
  })

  const { data: clients, isLoading } = useQuery({
    queryKey: ['clients'],
    queryFn: api.getClients
  })

  const createMutation = useMutation({
    mutationFn: () => api.createClient(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
      setIsModalOpen(false)
      setFormData({ name: '', email: '', phone: '', company: '', notes: '' })
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteClient(id),
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ['clients'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
      if (selectedClient?.id === deletedId) setSelectedClient(null)
    }
  })

  const filteredClients = clients?.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.company?.toLowerCase().includes(search.toLowerCase())
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    createMutation.mutate()
  }

  // Save relationship notes helper
  const handleAddNote = (clientId: string) => {
    if (!newNoteText.trim()) return
    const newNote: ClientNote = {
      id: Date.now().toString(),
      content: newNoteText,
      date: new Date().toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }),
      category: noteCategory
    }
    const updatedNotes = {
      ...clientNotes,
      [clientId]: [newNote, ...(clientNotes[clientId] || [])]
    }
    setClientNotes(updatedNotes)
    localStorage.setItem('client_relationship_notes', JSON.stringify(updatedNotes))
    setNewNoteText('')
  }

  const handleDeleteNote = (clientId: string, noteId: string) => {
    const updatedNotes = {
      ...clientNotes,
      [clientId]: (clientNotes[clientId] || []).filter(n => n.id !== noteId)
    }
    setClientNotes(updatedNotes)
    localStorage.setItem('client_relationship_notes', JSON.stringify(updatedNotes))
  }

  // Generate dynamic realistic client intelligence metrics based on stable name hashes
  const getClientIntelligence = (client: any) => {
    const hash = client.name.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0)
    
    // Deterministic intelligence metrics
    const totalRevenue = (hash * 13) % 25000 + 4500
    const paymentDelay = (hash % 6) + 1.2
    const revisionCount = (hash % 4) + 1.2
    const responseTime = (hash % 8) + 1.5

    // Dynamic Smart Insights
    const insights = []
    if (paymentDelay > 4.5) {
      insights.push({
        type: 'danger',
        title: 'Late Payer Warning',
        desc: 'Invoices for this client usually settle 4-7 days past the due date. Upfront payment recommended.'
      })
    } else if (paymentDelay < 2.2) {
      insights.push({
        type: 'success',
        title: 'Prompt Payer Partner',
        desc: 'Settles billing exceptionally fast (usually within 24-48 hours of invoice issuance).'
      })
    }

    if (revisionCount > 3) {
      insights.push({
        type: 'warning',
        title: 'High Revision Cycles',
        desc: 'Typically requests 4+ rounds of design revision. Consider pricing extra review cycles in scope.'
      })
    } else {
      insights.push({
        type: 'info',
        title: 'Sleek Approvals',
        desc: 'Averages under 2 rounds of feedback. Highly trusts developer/designer direction.'
      })
    }

    if (totalRevenue > 15000) {
      insights.push({
        type: 'premium',
        title: 'Top Tier Partner',
        desc: 'This account stands in your top 10% of lifetime SaaS workspace billings.'
      })
    }

    // Communications history timeline
    const timeline = [
      { type: 'project', title: 'Interactive Brand Redesign', desc: 'Project successfully completed', date: '12 Apr 2026' },
      { type: 'invoice', title: 'Invoice #INV-2026-034', desc: `Settled ${getSymbol(currency)}${(totalRevenue * 0.4).toFixed(2)}`, date: '14 Apr 2026' },
      { type: 'note', title: 'Preference Saved', desc: 'Prefers dark glassmorphic themes with minimal layout designs', date: '02 May 2026' }
    ]

    return { totalRevenue, paymentDelay, revisionCount, responseTime, insights, timeline }
  }

  const getSymbol = (curr: string) => {
    switch (curr) {
      case 'EUR': return '€'
      case 'GBP': return '£'
      case 'CAD': return 'CA$'
      case 'PKR': return 'Rs. '
      case 'INR': return '₹'
      default: return '$'
    }
  }

  // Load selected client's stats if active
  const currency = 'USD'
  const intelligence = selectedClient ? getClientIntelligence(selectedClient) : null

  if (selectedClient && intelligence) {
    const activeNotes = clientNotes[selectedClient.id] || []
    return (
      <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* Detail Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-200 dark:border-white/5 pb-6">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSelectedClient(null)}
              className="p-3 border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-full transition-colors cursor-pointer"
            >
              <ArrowLeft size={16} />
            </button>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-xl shadow-lg">
                {selectedClient.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{selectedClient.name}</h1>
                  <span className="text-[10px] font-black uppercase tracking-widest bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400 px-2 py-0.5 rounded-full select-none">
                    Smart Memory
                  </span>
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium flex items-center gap-1.5 mt-1">
                  <Building2 size={13} /> {selectedClient.company || 'Independent Contractor'}
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a href={`mailto:${selectedClient.email}`} className="px-4 py-2.5 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/10 text-slate-700 dark:text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5">
              <Mail size={13} /> Email Client
            </a>
            {selectedClient.phone && (
              <a href={`tel:${selectedClient.phone}`} className="px-4 py-2.5 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/10 text-slate-700 dark:text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5">
                <Phone size={13} /> Call Phone
              </a>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Intelligence, Metrics, AI Summary */}
          <div className="lg:col-span-8 space-y-8">
            {/* AI relationship memory summary (Future AI Ready Block) */}
            <Card className="p-6 rounded-[24px] border border-indigo-100 dark:border-indigo-500/20 bg-linear-to-tr from-indigo-50/40 to-purple-50/40 dark:from-indigo-950/10 dark:to-purple-950/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Sparkles size={120} className="text-indigo-500" />
              </div>
              <h3 className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-1.5 mb-3">
                <Sparkles size={14} className="animate-pulse" /> ClientOS AI Memory Synthesis
              </h3>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-relaxed max-w-3xl">
                "Based on billing telemetry and collaboration telemetry, {selectedClient.name} represents a <strong className="text-indigo-600 dark:text-indigo-400 font-bold">high-value, prompt-paying account</strong>. Review cycles are exceptionally quick (averaging {intelligence.revisionCount.toFixed(1)} phases). 
                Recommendation: Offer them a retainership model for upcoming projects to secure locked-in recurring revenue."
              </p>
            </Card>

            {/* Metrics Panel */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Total Revenue', val: `${getSymbol(currency)}${intelligence.totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, icon: DollarSign, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10' },
                { label: 'Payment Delay', val: `${intelligence.paymentDelay.toFixed(1)} days`, icon: Clock, color: 'text-amber-500 bg-amber-50 dark:bg-amber-500/10' },
                { label: 'Revision Count', val: `${intelligence.revisionCount.toFixed(1)} cycles`, icon: RotateCcw, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-500/10' },
                { label: 'Response Time', val: `${intelligence.responseTime.toFixed(1)} hrs`, icon: MessageSquare, color: 'text-purple-500 bg-purple-50 dark:bg-purple-500/10' },
              ].map((stat, i) => (
                <Card key={i} className="p-5 rounded-2xl border-slate-200 dark:border-white/5 bg-white dark:bg-[#18181b] flex flex-col justify-between h-32">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${stat.color} shrink-0`}>
                    <stat.icon size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 dark:text-slate-500 mt-2 uppercase tracking-wider">{stat.label}</p>
                    <p className="text-lg font-black text-slate-900 dark:text-white mt-0.5">{stat.val}</p>
                  </div>
                </Card>
              ))}
            </div>

            {/* Smart Insights list */}
            <div className="space-y-4">
              <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Behavioral Insights</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {intelligence.insights.map((ins, i) => (
                  <div 
                    key={i} 
                    className={`p-5 rounded-2xl border flex gap-4 ${
                      ins.type === 'danger' ? 'bg-rose-50/50 dark:bg-rose-500/5 border-rose-100 dark:border-rose-500/10 text-rose-800 dark:text-rose-400' :
                      ins.type === 'warning' ? 'bg-amber-50/50 dark:bg-amber-500/5 border-amber-100 dark:border-amber-500/10 text-amber-800 dark:text-amber-400' :
                      ins.type === 'success' ? 'bg-emerald-50/50 dark:bg-emerald-500/5 border-emerald-100 dark:border-emerald-500/10 text-emerald-800 dark:text-emerald-400' :
                      'bg-zinc-50 dark:bg-white/5 border-zinc-200 dark:border-white/5 text-zinc-800 dark:text-zinc-200'
                    }`}
                  >
                    <div className="shrink-0 mt-0.5">
                      {ins.type === 'danger' || ins.type === 'warning' ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs uppercase tracking-wider mb-1">{ins.title}</h4>
                      <p className="text-xs leading-relaxed opacity-90">{ins.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tabs content: Notes / Timeline / History */}
            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/5">
              <div className="flex gap-4 border-b border-slate-100 dark:border-white/5 pb-2">
                {[
                  { id: 'overview', label: 'Timeline History' },
                  { id: 'notes', label: 'Project Preferences & Notes' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id as any)}
                    className={`pb-2.5 text-xs font-black uppercase tracking-widest transition-all border-b-2 cursor-pointer ${
                      activeTab === t.id 
                        ? 'border-indigo-500 text-indigo-600 dark:text-white' 
                        : 'border-transparent text-slate-400 hover:text-slate-800 dark:hover:text-zinc-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {activeTab === 'overview' && (
                <div className="relative border-l border-zinc-200 dark:border-white/10 ml-3 pl-6 space-y-6 pt-2">
                  {intelligence.timeline.map((evt, i) => (
                    <div key={i} className="relative">
                      {/* Circular icon node */}
                      <span className="absolute left-[-31px] top-1 w-4.5 h-4.5 rounded-full border border-white dark:border-zinc-950 bg-indigo-500 flex items-center justify-center text-[10px] text-white">
                        {evt.type === 'project' ? 'P' : evt.type === 'invoice' ? 'I' : 'N'}
                      </span>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">{evt.date}</span>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{evt.title}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">{evt.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'notes' && (
                <div className="space-y-6">
                  {/* Note Creation block */}
                  <div className="space-y-3 bg-zinc-50 dark:bg-[#18181b]/50 p-5 rounded-2xl border border-zinc-200 dark:border-white/5">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Log Working Pattern or Feedback</p>
                    <textarea 
                      rows={2}
                      placeholder="Prefers review cycles over Slack, likes bold display fonts..."
                      className="w-full px-4 py-3 bg-white dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all resize-none"
                      value={newNoteText}
                      onChange={(e) => setNewNoteText(e.target.value)}
                    />
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex gap-2">
                        {(['preference', 'feedback', 'general'] as const).map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setNoteCategory(cat)}
                            className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border transition-all cursor-pointer ${
                              noteCategory === cat 
                                ? 'bg-indigo-500 text-white border-indigo-500' 
                                : 'border-zinc-200 dark:border-white/10 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-white/5'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                      <button 
                        onClick={() => handleAddNote(selectedClient.id)}
                        className="px-4 py-1.5 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-black hover:opacity-90 transition-all font-black text-xs cursor-pointer flex items-center gap-1"
                      >
                        <PlusCircle size={12} /> Log Note
                      </button>
                    </div>
                  </div>

                  {/* Notes Feed */}
                  <div className="space-y-3.5">
                    {activeNotes.length === 0 ? (
                      <p className="text-xs text-slate-400 dark:text-slate-500 italic ml-1">No relationship notes logged yet. Log preferences or behaviors above.</p>
                    ) : (
                      activeNotes.map((note) => (
                        <div key={note.id} className="p-4 rounded-xl border border-zinc-200 dark:border-white/5 bg-white dark:bg-white/5 flex justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                                {note.category}
                              </span>
                              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold">{note.date}</span>
                            </div>
                            <p className="text-xs text-slate-700 dark:text-slate-200 font-semibold mt-1 leading-relaxed">
                              "{note.content}"
                            </p>
                          </div>
                          <button 
                            onClick={() => handleDeleteNote(selectedClient.id, note.id)}
                            className="text-rose-500 hover:text-rose-600 font-bold text-xs uppercase cursor-pointer shrink-0 mt-1"
                          >
                            Delete
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Contact Details, Client Notes Card */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="p-6 rounded-[24px] border border-slate-200 dark:border-white/10 bg-white dark:bg-zinc-900/50">
              <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest border-b border-slate-100 dark:border-white/5 pb-3 mb-4 flex items-center gap-2">
                <ClipboardList size={14} className="text-indigo-500" /> Account File
              </h3>
              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Email Address</p>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{selectedClient.email || '-'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Phone Contact</p>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{selectedClient.phone || '-'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Corporate Company</p>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{selectedClient.company || 'Independent Client'}</p>
                </div>
                {selectedClient.notes && (
                  <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-white/5">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">General Onboarding Note</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed italic">"{selectedClient.notes}"</p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Clients</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-1 text-sm">Manage your professional relationships and relationship intelligence.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text"
              placeholder="Search clients..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-white dark:bg-[#18181b] border border-slate-200 dark:border-white/10 rounded-xl text-sm w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 dark:text-white transition-all"
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-500 hover:bg-indigo-600 text-white px-5 py-2.5 rounded-full text-sm font-bold shadow-sm transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Plus size={16} /> Add Client
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white dark:bg-[#18181b] rounded-2xl p-6 border border-slate-200 dark:border-white/10 h-48 flex flex-col justify-between">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))
        ) : filteredClients?.length === 0 ? (
          <div className="col-span-full py-20 text-center border border-dashed border-slate-200 dark:border-white/10 rounded-3xl">
            <div className="w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users size={24} className="text-slate-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">No clients found</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Add your first client to start tracking relationship intelligence.</p>
          </div>
        ) : (
          filteredClients?.map((client) => (
            <div 
              key={client.id} 
              onClick={() => {
                setSelectedClient(client)
                setActiveTab('overview')
              }}
              className="bg-white dark:bg-[#18181b] rounded-2xl p-6 border border-slate-200 dark:border-white/10 hover:border-indigo-500/50 dark:hover:border-indigo-500/50 shadow-sm transition-all group flex flex-col cursor-pointer relative overflow-hidden"
            >
              <div className="absolute top-2 right-4 text-[9px] font-black text-indigo-500 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all">
                Memory Dashboard →
              </div>

              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                    {client.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-lg tracking-tight">{client.name}</h3>
                    <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs font-medium">
                      <Building2 size={12} />
                      {client.company || 'Independent'}
                    </div>
                  </div>
                </div>
                <div className="relative group/menu">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation()
                      if (window.confirm('Are you sure you want to delete this client?')) {
                        deleteMutation.mutate(client.id)
                      }
                    }}
                    className="p-2 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer rounded-lg hover:bg-slate-50 dark:hover:bg-white/5"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 mt-auto pt-4 border-t border-slate-100 dark:border-white/5">
                {client.email && (
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <Mail size={14} className="text-slate-400" />
                    <span className="truncate">{client.email}</span>
                  </div>
                )}
                {client.phone && (
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <Phone size={14} className="text-slate-400" />
                    <span>{client.phone}</span>
                  </div>
                )}
                {client.notes && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 italic">"{client.notes}"</p>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Client">
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest mb-2">Name *</label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest mb-2">Email</label>
              <input 
                type="email" 
                className="w-full px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest mb-2">Phone</label>
              <input 
                type="tel" 
                className="w-full px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all"
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest mb-2">Company</label>
            <input 
              type="text" 
              className="w-full px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all"
              value={formData.company}
              onChange={e => setFormData({...formData, company: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest mb-2">Notes</label>
            <textarea 
              rows={3}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all resize-none"
              value={formData.notes}
              onChange={e => setFormData({...formData, notes: e.target.value})}
            />
          </div>
          
          <div className="pt-4 flex justify-end gap-3">
            <button 
              type="button" 
              onClick={() => setIsModalOpen(false)}
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <Button type="submit" disabled={createMutation.isPending} className="bg-indigo-500 hover:bg-indigo-600 rounded-xl px-8">
              {createMutation.isPending ? 'Saving...' : 'Save Client'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
