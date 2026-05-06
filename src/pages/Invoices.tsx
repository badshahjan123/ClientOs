import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../services/api'
import { useLocation } from 'react-router-dom'

import { Receipt, Search, Plus, CheckCircle2, Clock, Building2, Palette, Printer } from 'lucide-react'
import { Modal } from '../components/ui/Modal'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import InvoiceCustomizer from '../components/InvoiceCustomizer'

export default function Invoices() {
  const queryClient = useQueryClient()
  const location = useLocation()
  const [view, setView] = useState<'list' | 'customize'>('list')
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'All' | 'Unpaid' | 'Paid'>(() => {
    return location.state?.filter === 'unpaid' ? 'Unpaid' : 'All'
  })
  const [formData, setFormData] = useState({ clientId: '', amount: '', dueDate: '' })

  const { data: invoices, isLoading } = useQuery({
    queryKey: ['invoices'],
    queryFn: api.getInvoices
  })

  const { data: clients } = useQuery({
    queryKey: ['clients'],
    queryFn: api.getClients
  })

  const createMutation = useMutation({
    mutationFn: () => api.createInvoice({ ...formData, amount: parseFloat(formData.amount) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
      queryClient.invalidateQueries({ queryKey: ['activities'] })
      setIsModalOpen(false)
      setFormData({ clientId: '', amount: '', dueDate: '' })
    }
  })

  const markPaidMutation = useMutation({
    mutationFn: (id: string) => api.markInvoicePaid(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
      queryClient.invalidateQueries({ queryKey: ['activities'] })
    }
  })

  const filteredInvoices = invoices?.filter(i => {
    const matchesSearch = i.clientName?.toLowerCase().includes(search.toLowerCase()) || 
                          i.company?.toLowerCase().includes(search.toLowerCase())
    if (statusFilter === 'All') return matchesSearch
    return matchesSearch && i.status === statusFilter
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    createMutation.mutate()
  }

  if (view === 'customize') {
    return (
      <div className="p-6 lg:p-10">
        <InvoiceCustomizer 
          onBack={() => setView('list')} 
          invoiceData={selectedInvoice} 
        />
      </div>
    )
  }

  const activeRole = localStorage.getItem('clientos_user_role') || 'Admin'
  if (activeRole === 'Developer' || activeRole === 'Viewer') {
    return (
      <div className="p-6 lg:p-10 max-w-[1200px] mx-auto flex flex-col items-center justify-center text-center min-h-[500px]">
        <div className="bg-white/80 dark:bg-[#18181b]/50 backdrop-blur-xl rounded-[32px] border border-slate-200 dark:border-white/10 p-12 max-w-lg space-y-6 shadow-xl">
          <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 flex items-center justify-center text-rose-500 mx-auto animate-pulse">
            <Receipt size={32} />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Billing Access Restricted</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
              Your active workspace role is <span className="font-extrabold text-indigo-500">{activeRole}</span>. Financial and billing modules are restricted to <span className="font-bold text-slate-800 dark:text-slate-200">Admin</span> and <span className="font-bold text-slate-800 dark:text-slate-200">Manager</span> users only.
            </p>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-white/5">
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest leading-normal">
              Modify your workspace role inside the sidebar profile to view financial metrics.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-10 max-w-[1200px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-black text-zinc-900 dark:text-white tracking-tight">Invoices</h1>
          <p className="text-zinc-500 dark:text-zinc-400 font-medium mt-1 text-sm">Manage billing, pending revenue, and payment history.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input 
              type="text"
              placeholder="Search invoices..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-white/10 rounded-xl text-sm w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 dark:text-white transition-all"
            />
          </div>
          <button 
            onClick={() => {
              setSelectedInvoice(null)
              setView('customize')
            }}
            className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-white/5 hover:bg-zinc-50 dark:hover:bg-white/10 text-zinc-700 dark:text-white px-5 py-2.5 rounded-full text-sm font-bold shadow-sm transition-all flex items-center gap-2 cursor-pointer"
          >
            <Palette size={16} className="text-indigo-500" /> Branding Template
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-zinc-900 dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 px-5 py-2.5 rounded-full text-sm font-bold shadow-sm transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus size={16} /> Create Invoice
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 shrink-0">
        {(['All', 'Unpaid', 'Paid'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setStatusFilter(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              statusFilter === tab 
                ? 'bg-zinc-900 dark:bg-white text-white dark:text-black shadow-sm' 
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/5'
            }`}
          >
            {tab === 'All' ? 'All Invoices' : tab === 'Unpaid' ? 'Unpaid Invoices' : 'Paid Invoices'}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-white/5">
              <th className="px-6 py-4 text-xs font-black text-zinc-400 uppercase tracking-widest">Client</th>
              <th className="px-6 py-4 text-xs font-black text-zinc-400 uppercase tracking-widest">Amount</th>
              <th className="px-6 py-4 text-xs font-black text-zinc-400 uppercase tracking-widest">Status</th>
              <th className="px-6 py-4 text-xs font-black text-zinc-400 uppercase tracking-widest">Due Date</th>
              <th className="px-6 py-4 text-xs font-black text-zinc-400 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-zinc-100 dark:border-white/5">
                  <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
                  <td className="px-6 py-4"><Skeleton className="h-4 w-16" /></td>
                  <td className="px-6 py-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
                  <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
                  <td className="px-6 py-4 text-right"><Skeleton className="h-8 w-24 ml-auto rounded-lg" /></td>
                </tr>
              ))
            ) : filteredInvoices?.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-16 text-center">
                  <div className="w-16 h-16 bg-zinc-50 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Receipt size={24} className="text-zinc-400" />
                  </div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-1">No invoices found</h3>
                  <p className="text-zinc-500 dark:text-zinc-400 text-sm">Create an invoice to bill a client.</p>
                </td>
              </tr>
            ) : (
              filteredInvoices?.map(invoice => (
                <tr key={invoice.id} className="border-b border-zinc-100 dark:border-white/5 hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-zinc-900 dark:text-white">{invoice.clientName}</div>
                    {invoice.company && <div className="text-xs text-zinc-500 flex items-center gap-1 mt-0.5"><Building2 size={10} />{invoice.company}</div>}
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-bold text-lg text-zinc-900 dark:text-white">${invoice.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </td>
                  <td className="px-6 py-4">
                    {invoice.status === 'Paid' ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                        <CheckCircle2 size={12} /> Paid
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
                        <Clock size={12} /> Unpaid
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                    <button 
                      onClick={() => {
                        setSelectedInvoice(invoice)
                        setView('customize')
                      }}
                      className="px-3.5 py-2 border border-zinc-200 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-white/10 text-zinc-700 dark:text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer size={13} className="text-indigo-500" /> Customize & Print
                    </button>
                    {invoice.status === 'Unpaid' ? (
                      <button 
                        onClick={() => { if (window.confirm('Mark this invoice as Paid?')) markPaidMutation.mutate(invoice.id) }}
                        className="px-3.5 py-2 bg-zinc-900 dark:bg-white text-white dark:text-black rounded-lg text-xs font-bold hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all cursor-pointer"
                      >
                        Mark Paid
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 px-3.5 py-2">Settled</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create Invoice">
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-widest mb-2">Bill To Client *</label>
            <select 
              required
              className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all appearance-none cursor-pointer"
              value={formData.clientId}
              onChange={e => setFormData({...formData, clientId: e.target.value})}
            >
              <option value="" disabled>Select a client...</option>
              {clients?.map(c => (
                <option key={c.id} value={c.id}>{c.name} {c.company ? `(${c.company})` : ''}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-widest mb-2">Amount ($) *</label>
              <input 
                required
                type="number" 
                step="0.01"
                min="0"
                className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all"
                value={formData.amount}
                onChange={e => setFormData({...formData, amount: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-widest mb-2">Due Date</label>
              <input 
                type="date" 
                className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all scheme-light dark:scheme-dark"
                value={formData.dueDate}
                onChange={e => setFormData({...formData, dueDate: e.target.value})}
              />
            </div>
          </div>
          
          <div className="pt-4 flex justify-end gap-3">
            <button 
              type="button" 
              onClick={() => setIsModalOpen(false)}
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <Button type="submit" disabled={createMutation.isPending} className="bg-indigo-500 hover:bg-indigo-600 rounded-xl px-8">
              {createMutation.isPending ? 'Generating...' : 'Create Invoice'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
