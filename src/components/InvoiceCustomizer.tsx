import { useState, useEffect } from 'react'
import { Layout, Palette, ToggleLeft, ToggleRight, FileText, CheckCircle, Printer, ArrowLeft, Landmark, Award, Mail, Phone, MapPin, Sparkles } from 'lucide-react'
import { Card } from './ui/Card'
import { Button } from './ui/Button'

interface InvoiceCustomizerProps {
  onBack: () => void
  invoiceData?: {
    id: string
    clientName: string
    company?: string
    amount: number
    dueDate?: string
  }
}

export default function InvoiceCustomizer({ onBack, invoiceData }: InvoiceCustomizerProps) {
  const [layout, setLayout] = useState<'minimal' | 'modern' | 'corporate' | 'creative'>('modern')
  const [brandColor, setBrandColor] = useState('#6366f1')
  const [fontStyle, setFontStyle] = useState<'sans' | 'serif' | 'mono'>('sans')
  const [footerText, setFooterText] = useState('Thank you for partnering with us. We appreciate your business!')
  const [currency, setCurrency] = useState('USD')
  const [prefix, setPrefix] = useState('INV')
  const [showTax, setShowTax] = useState(true)
  const [showNotes, setShowNotes] = useState(true)
  const [showPaymentInfo, setShowPaymentInfo] = useState(true)
  const [companyName, setCompanyName] = useState('ClientOS Studio')
  const [companyLogoInitials, setCompanyLogoInitials] = useState('CS')
  const [status, setStatus] = useState<'Paid' | 'Pending' | 'Overdue'>('Pending')
  const [saved, setSaved] = useState(false)

  // Payment Details
  const [bankName, setBankName] = useState('ClientOS International Bank')
  const [accountName, setAccountName] = useState('ClientOS LLC')
  const [iban, setIban] = useState('US89 COBA 0002 9182 4912 30')
  const [swift, setSwift] = useState('COBAUS33XXX')

  // Client Details
  const [clientEmail, setClientEmail] = useState('billing@acme.com')
  const [clientPhone, setClientPhone] = useState('+1 (555) 902-1241')
  const [clientAddress, setClientAddress] = useState('100 Pine Street, Suite 2400, San Francisco, CA 94111')

  // Load template profile from localStorage on mount
  useEffect(() => {
    const savedProfile = localStorage.getItem('invoice_template_profile')
    if (savedProfile) {
      try {
        const parsed = JSON.parse(savedProfile)
        setLayout(parsed.layout || 'modern')
        setBrandColor(parsed.brandColor || '#6366f1')
        setFontStyle(parsed.fontStyle || 'sans')
        setFooterText(parsed.footerText || 'Thank you for partnering with us. We appreciate your business!')
        setCurrency(parsed.currency || 'USD')
        setPrefix(parsed.prefix || 'INV')
        setShowTax(parsed.showTax ?? true)
        setShowNotes(parsed.showNotes ?? true)
        setShowPaymentInfo(parsed.showPaymentInfo ?? true)
        setCompanyName(parsed.companyName || 'ClientOS Studio')
        setCompanyLogoInitials(parsed.companyLogoInitials || 'CS')
        setBankName(parsed.bankName || 'ClientOS International Bank')
        setAccountName(parsed.accountName || 'ClientOS LLC')
        setIban(parsed.iban || 'US89 COBA 0002 9182 4912 30')
        setSwift(parsed.swift || 'COBAUS33XXX')
      } catch (e) {
        console.error(e)
      }
    }
  }, [])

  const handleSaveProfile = () => {
    const profile = {
      layout,
      brandColor,
      fontStyle,
      footerText,
      currency,
      prefix,
      showTax,
      showNotes,
      showPaymentInfo,
      companyName,
      companyLogoInitials,
      bankName,
      accountName,
      iban,
      swift
    }
    localStorage.setItem('invoice_template_profile', JSON.stringify(profile))
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handlePrint = () => {
    window.print()
  }

  // Get currency symbol
  const getSymbol = () => {
    switch (currency) {
      case 'EUR': return '€'
      case 'GBP': return '£'
      case 'CAD': return 'CA$'
      case 'PKR': return 'Rs. '
      case 'INR': return '₹'
      case 'AED': return 'AED '
      case 'SAR': return 'SR '
      case 'JPY': return '¥'
      case 'AUD': return 'A$'
      default: return '$'
    }
  }

  // Premium Date Formatter (Example: 06 May 2026)
  const formatDate = (dateStr?: string) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const d = dateStr ? new Date(dateStr) : new Date()
    if (isNaN(d.getTime())) return '06 May 2026'
    const day = String(d.getDate()).padStart(2, '0')
    const month = months[d.getMonth()]
    const year = d.getFullYear()
    return `${day} ${month} ${year}`
  }

  const previewInvoice = {
    number: `${prefix}-2026-042`,
    date: formatDate(),
    dueDate: formatDate(invoiceData?.dueDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()),
    clientName: invoiceData?.clientName || 'Acme Corporation',
    clientCompany: invoiceData?.company || 'Acme Global Ltd',
    amount: invoiceData?.amount || 2450.00,
    taxRate: 0.15, // 15%
    items: [
      { desc: 'Premium Brand Redesign & Layout Strategy', hours: 35, rate: 50 },
      { desc: 'ClientOS SaaS Integration & Setup Support', hours: 14, rate: 50 },
    ]
  }

  const subtotal = previewInvoice.amount
  const taxAmount = subtotal * previewInvoice.taxRate
  const total = showTax ? subtotal + taxAmount : subtotal

  return (
    <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500 print:p-0 print:m-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-zinc-100 dark:border-white/5 pb-6 print:hidden">
        <div>
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-xs font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-widest hover:text-zinc-900 dark:hover:text-white transition-colors mb-2 cursor-pointer"
          >
            <ArrowLeft size={14} /> Back to Invoices
          </button>
          <h1 className="text-3xl font-black text-zinc-900 dark:text-white tracking-tight">Invoice Customizer</h1>
          <p className="text-zinc-500 dark:text-zinc-400 font-medium text-sm mt-1">Branded visual customizer for instant, client-ready invoicing.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleSaveProfile}
            className="h-11 px-6 rounded-xl bg-zinc-100 dark:bg-white/10 hover:bg-zinc-200 dark:hover:bg-white/20 text-zinc-900 dark:text-white font-bold text-sm transition-all flex items-center gap-2 shadow-sm cursor-pointer"
          >
            {saved ? <CheckCircle size={16} className="text-emerald-500" /> : <FileText size={16} />}
            {saved ? 'Branding Saved' : 'Save Template'}
          </button>
          <Button 
            onClick={handlePrint}
            className="h-11 px-6 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all font-bold gap-2 shadow-sm cursor-pointer"
          >
            <Printer size={16} /> Print or Save PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start print:block">
        {/* Left Customizer Controls Panel */}
        <div className="lg:col-span-5 space-y-6 print:hidden">
          {/* Layout Presets */}
          <Card className="p-6 rounded-3xl border-zinc-200 dark:border-white/10 shadow-sm bg-white dark:bg-zinc-900/50 backdrop-blur-xl">
            <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-widest flex items-center gap-2.5 mb-5 border-b border-zinc-100 dark:border-white/5 pb-3">
              <Layout size={16} className="text-indigo-500" /> Prebuilt Layout
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'minimal', label: 'Minimal', desc: 'Sleek & clean' },
                { id: 'modern', label: 'Modern', desc: 'Side accents' },
                { id: 'corporate', label: 'Corporate', desc: 'Traditional structured' },
                { id: 'creative', label: 'Creative', desc: 'Bold gradients' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setLayout(item.id as any)}
                  className={`p-4 rounded-2xl text-left border-2 transition-all cursor-pointer ${
                    layout === item.id 
                      ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-500/10' 
                      : 'border-zinc-200 dark:border-white/5 hover:border-zinc-300 dark:hover:border-white/10 bg-transparent'
                  }`}
                >
                  <p className="font-bold text-sm text-zinc-900 dark:text-white">{item.label}</p>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1 font-medium">{item.desc}</p>
                </button>
              ))}
            </div>
          </Card>

          {/* Visual Customization */}
          <Card className="p-6 rounded-3xl border-zinc-200 dark:border-white/10 shadow-sm bg-white dark:bg-zinc-900/50 backdrop-blur-xl space-y-5">
            <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-widest flex items-center gap-2.5 mb-1 border-b border-zinc-100 dark:border-white/5 pb-3">
              <Palette size={16} className="text-indigo-500" /> Branding & Style
            </h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Company Name</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Logo Monogram</label>
                  <input 
                    type="text" 
                    maxLength={3}
                    className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all"
                    value={companyLogoInitials}
                    onChange={(e) => setCompanyLogoInitials(e.target.value.toUpperCase())}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Font Style</label>
                  <select 
                    className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all appearance-none cursor-pointer"
                    value={fontStyle}
                    onChange={(e) => setFontStyle(e.target.value as any)}
                  >
                    <option value="sans">Modern Sans</option>
                    <option value="serif">Premium Serif</option>
                    <option value="mono">Developer Mono</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Currency</label>
                  <select 
                    className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all appearance-none cursor-pointer"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="CAD">CAD (CA$)</option>
                    <option value="PKR">PKR (Rs.)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="AED">AED (AED)</option>
                    <option value="SAR">SAR (SR)</option>
                    <option value="AUD">AUD (A$)</option>
                    <option value="JPY">JPY (¥)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Invoice Prefix</label>
                  <input 
                    type="text" 
                    maxLength={6}
                    className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all"
                    value={prefix}
                    onChange={(e) => setPrefix(e.target.value.toUpperCase())}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Invoice Status</label>
                  <select 
                    className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all appearance-none cursor-pointer"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                  >
                    <option value="Pending">Pending / Unpaid</option>
                    <option value="Paid">Paid</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Brand Color Accent</label>
                <div className="flex items-center gap-3">
                  <input 
                    type="color" 
                    className="w-12 h-12 rounded-xl border border-zinc-200 dark:border-white/10 cursor-pointer overflow-hidden p-0 bg-transparent"
                    value={brandColor}
                    onChange={(e) => setBrandColor(e.target.value)}
                  />
                  <div className="flex gap-2 flex-wrap">
                    {['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4'].map((color) => (
                      <button 
                        key={color} 
                        type="button"
                        onClick={() => setBrandColor(color)}
                        className={`w-6 h-6 rounded-full border border-black/10 cursor-pointer`} 
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Expanded Client Information */}
          <Card className="p-6 rounded-3xl border-zinc-200 dark:border-white/10 shadow-sm bg-white dark:bg-zinc-900/50 backdrop-blur-xl space-y-4">
            <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-widest flex items-center gap-2.5 mb-1 border-b border-zinc-100 dark:border-white/5 pb-3">
              <Award size={16} className="text-indigo-500" /> Client Metadata
            </h3>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Client Email</label>
                <input 
                  type="email"
                  className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Client Phone</label>
                <input 
                  type="text"
                  className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Client Address</label>
                <textarea 
                  rows={2}
                  className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all resize-none"
                  value={clientAddress}
                  onChange={(e) => setClientAddress(e.target.value)}
                />
              </div>
            </div>
          </Card>

          {/* Payment Section */}
          <Card className="p-6 rounded-3xl border-zinc-200 dark:border-white/10 shadow-sm bg-white dark:bg-zinc-900/50 backdrop-blur-xl space-y-4">
            <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-widest flex items-center gap-2.5 mb-1 border-b border-zinc-100 dark:border-white/5 pb-3">
              <Landmark size={16} className="text-indigo-500" /> Settlement Details
            </h3>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Bank Name</label>
                  <input 
                    type="text"
                    className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Account Name</label>
                  <input 
                    type="text"
                    className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">IBAN</label>
                  <input 
                    type="text"
                    className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all"
                    value={iban}
                    onChange={(e) => setIban(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">SWIFT / BIC</label>
                  <input 
                    type="text"
                    className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all"
                    value={swift}
                    onChange={(e) => setSwift(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </Card>

          {/* Section Toggles */}
          <Card className="p-6 rounded-3xl border-zinc-200 dark:border-white/10 shadow-sm bg-white dark:bg-zinc-900/50 backdrop-blur-xl space-y-4">
            <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-widest flex items-center gap-2.5 mb-1 border-b border-zinc-100 dark:border-white/5 pb-3">
              <ToggleLeft size={16} className="text-indigo-500" /> Layout Toggles
            </h3>
            
            <div className="space-y-3">
              {[
                { id: 'tax', label: 'Show Estimated Tax (15%)', val: showTax, set: setShowTax },
                { id: 'notes', label: 'Show Client Notes', val: showNotes, set: setShowNotes },
                { id: 'pay', label: 'Show Payment Details', val: showPaymentInfo, set: setShowPaymentInfo },
              ].map((sec) => (
                <div key={sec.id} className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-white/5 rounded-2xl border border-zinc-200 dark:border-white/5">
                  <span className="text-xs font-black text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">{sec.label}</span>
                  <button 
                    onClick={() => sec.set(!sec.val)}
                    className="text-indigo-500 hover:text-indigo-600 transition-colors cursor-pointer"
                  >
                    {sec.val ? <ToggleRight size={32} /> : <ToggleLeft size={32} className="text-zinc-400" />}
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Invoice Live Preview Panel (Simulated Paper-style Layout) */}
        <div className="lg:col-span-7 bg-white p-12 rounded-[32px] border border-zinc-100 dark:border-zinc-800 shadow-2xl shadow-zinc-200/50 dark:shadow-none min-h-[840px] flex flex-col justify-between print:border-none print:shadow-none print:p-0 print:m-0 relative overflow-hidden text-black print:text-black">
          {/* Subtle Dynamic Colored Ribbon at the Top (SaaS Feel) */}
          <div className="absolute top-0 left-0 right-0 h-2" style={{ backgroundColor: brandColor }}></div>

          <div 
            className={`flex-1 flex flex-col justify-between ${
              fontStyle === 'serif' ? 'font-serif' : fontStyle === 'mono' ? 'font-mono' : 'font-sans'
            }`}
          >
            {/* Header / Layout Selection */}
            {layout === 'minimal' && (
              <div className="space-y-10">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg text-white shadow-md select-none shrink-0" style={{ backgroundColor: brandColor }}>
                      {companyLogoInitials}
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-zinc-900">{companyName}</h2>
                      <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Premium Partner</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <h1 className="text-2xl font-black tracking-tight" style={{ color: brandColor }}>INVOICE</h1>
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mt-1">No. {previewInvoice.number}</p>
                    {/* Dynamic Status Badge */}
                    <div className="mt-2.5">
                      {status === 'Paid' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-emerald-50 text-emerald-600 border border-emerald-100 select-none">
                          Paid
                        </span>
                      ) : status === 'Overdue' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-rose-50 text-rose-600 border border-rose-100 select-none animate-pulse">
                          Overdue
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-amber-50 text-amber-600 border border-amber-100 select-none">
                          Pending
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8 border-t border-zinc-100 pt-8">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5">Billed To</p>
                    <p className="font-bold text-sm text-zinc-900">{previewInvoice.clientName}</p>
                    {previewInvoice.clientCompany && <p className="text-xs text-zinc-500 font-semibold">{previewInvoice.clientCompany}</p>}
                    <div className="text-[11px] text-zinc-400 space-y-0.5 pt-1">
                      <p className="flex items-center gap-1.5"><Mail size={10} /> {clientEmail}</p>
                      <p className="flex items-center gap-1.5"><Phone size={10} /> {clientPhone}</p>
                      <p className="flex items-center gap-1.5"><MapPin size={10} /> {clientAddress}</p>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5">Invoice Meta</p>
                    <p className="text-xs text-zinc-500"><strong className="text-zinc-700 font-bold">Issued:</strong> {previewInvoice.date}</p>
                    <p className="text-xs text-zinc-500"><strong className="text-zinc-700 font-bold">Due Date:</strong> {previewInvoice.dueDate}</p>
                  </div>
                </div>
              </div>
            )}

            {layout === 'modern' && (
              <div className="space-y-10">
                <div className="relative overflow-hidden rounded-2xl bg-zinc-50 p-6 flex justify-between items-center border border-zinc-100">
                  <div className="absolute left-0 top-0 bottom-0 w-2" style={{ backgroundColor: brandColor }}></div>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center font-black text-2xl text-white shadow-lg shrink-0" style={{ backgroundColor: brandColor }}>
                      {companyLogoInitials}
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-zinc-900">{companyName}</h2>
                      <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Branded Agency Partner</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <h1 className="text-2xl font-black tracking-tight" style={{ color: brandColor }}>INVOICE</h1>
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mt-1">No. {previewInvoice.number}</p>
                    {/* Status badge */}
                    <div className="mt-2">
                      {status === 'Paid' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-emerald-50 text-emerald-600 border border-emerald-100 select-none">
                          Paid
                        </span>
                      ) : status === 'Overdue' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-rose-50 text-rose-600 border border-rose-100 select-none animate-pulse">
                          Overdue
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-amber-50 text-amber-600 border border-amber-100 select-none">
                          Pending
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5">Recipient Client</p>
                    <p className="font-bold text-base text-zinc-900">{previewInvoice.clientName}</p>
                    {previewInvoice.clientCompany && <p className="text-xs text-zinc-500 font-semibold">{previewInvoice.clientCompany}</p>}
                    <div className="text-[11px] text-zinc-400 space-y-0.5 pt-1">
                      <p className="flex items-center gap-1.5"><Mail size={10} /> {clientEmail}</p>
                      <p className="flex items-center gap-1.5"><Phone size={10} /> {clientPhone}</p>
                      <p className="flex items-center gap-1.5"><MapPin size={10} /> {clientAddress}</p>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5">Timeline</p>
                    <p className="text-xs text-zinc-500"><strong className="text-zinc-700 font-bold">Issued Date:</strong> {previewInvoice.date}</p>
                    <p className="text-xs text-zinc-500"><strong className="text-zinc-700 font-bold">Payment Due:</strong> {previewInvoice.dueDate}</p>
                  </div>
                </div>
              </div>
            )}

            {layout === 'corporate' && (
              <div className="space-y-10">
                <div className="border-b-4 pb-6 flex justify-between items-end" style={{ borderColor: brandColor }}>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center font-black text-2xl text-white shadow-md shrink-0" style={{ backgroundColor: brandColor }}>
                      {companyLogoInitials}
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-zinc-900 uppercase tracking-tight">{companyName}</h2>
                      <p className="text-xs text-zinc-500 uppercase font-bold tracking-wider">Corporate Billing Department</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <h1 className="text-xl font-black text-zinc-900 uppercase tracking-widest">OFFICIAL INVOICE</h1>
                    <p className="text-xs text-zinc-400 font-bold uppercase mt-1">ID: #{previewInvoice.number}</p>
                    {/* Status badge */}
                    <div className="mt-1.5">
                      {status === 'Paid' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-emerald-50 text-emerald-600 border border-emerald-100 select-none">
                          Paid
                        </span>
                      ) : status === 'Overdue' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-rose-50 text-rose-600 border border-rose-100 select-none animate-pulse">
                          Overdue
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-amber-50 text-amber-600 border border-amber-100 select-none">
                          Pending
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8">
                  <div className="border-l-2 pl-4 border-zinc-200">
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5">Prepared For</p>
                    <p className="font-bold text-sm text-zinc-900">{previewInvoice.clientName}</p>
                    {previewInvoice.clientCompany && <p className="text-xs text-zinc-500 font-semibold">{previewInvoice.clientCompany}</p>}
                    <div className="text-[11px] text-zinc-400 space-y-0.5 pt-1">
                      <p className="flex items-center gap-1.5"><Mail size={10} /> {clientEmail}</p>
                      <p className="flex items-center gap-1.5"><Phone size={10} /> {clientPhone}</p>
                      <p className="flex items-center gap-1.5"><MapPin size={10} /> {clientAddress}</p>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5">Invoice Summary</p>
                    <p className="text-xs text-zinc-500 font-semibold">Date Issued: {previewInvoice.date}</p>
                    <p className="text-xs text-zinc-500 font-semibold">Due Date: {previewInvoice.dueDate}</p>
                  </div>
                </div>
              </div>
            )}

            {layout === 'creative' && (
              <div className="space-y-10">
                <div className="rounded-[24px] p-8 text-white relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-inner" style={{ background: `linear-gradient(135deg, ${brandColor}, #4338ca)` }}>
                  <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#ffffff 0.5px, transparent 0.5px)', backgroundSize: '16px 16px' }}></div>
                  <div className="z-10 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center font-black text-2xl text-indigo-600 bg-white shadow-md shrink-0">
                      {companyLogoInitials}
                    </div>
                    <div>
                      <h2 className="text-2xl font-black tracking-tight">{companyName}</h2>
                      <p className="text-white/80 text-[10px] font-black uppercase tracking-widest mt-0.5 flex items-center gap-1"><Sparkles size={11} /> Creative Partnership</p>
                    </div>
                  </div>
                  <div className="text-left md:text-right z-10 shrink-0">
                    <h1 className="text-xl font-black tracking-widest">INVOICE</h1>
                    <p className="text-white/85 text-xs font-bold mt-0.5">ID: #{previewInvoice.number}</p>
                    {/* Status badge */}
                    <div className="mt-2">
                      {status === 'Paid' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-white/20 text-white select-none">
                          Paid
                        </span>
                      ) : status === 'Overdue' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-rose-500/30 text-rose-200 select-none animate-pulse">
                          Overdue
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-amber-500/30 text-amber-200 select-none">
                          Pending
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5">Partner Client</p>
                    <p className="font-bold text-base text-zinc-900">{previewInvoice.clientName}</p>
                    {previewInvoice.clientCompany && <p className="text-xs text-zinc-500 font-semibold">{previewInvoice.clientCompany}</p>}
                    <div className="text-[11px] text-zinc-400 space-y-0.5 pt-1">
                      <p className="flex items-center gap-1.5"><Mail size={10} /> {clientEmail}</p>
                      <p className="flex items-center gap-1.5"><Phone size={10} /> {clientPhone}</p>
                      <p className="flex items-center gap-1.5"><MapPin size={10} /> {clientAddress}</p>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5">Project Date</p>
                    <p className="text-xs text-zinc-500 font-bold">Issued: {previewInvoice.date}</p>
                    <p className="text-xs text-zinc-500 font-bold">Payable By: {previewInvoice.dueDate}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Table Section */}
            <div className="mt-10 overflow-hidden rounded-xl border border-zinc-100">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-zinc-50 border-b border-zinc-100 font-bold text-zinc-500">
                    <th className="px-5 py-3">Description</th>
                    <th className="px-5 py-3 text-center">Hours</th>
                    <th className="px-5 py-3 text-right">Rate</th>
                    <th className="px-5 py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {previewInvoice.items.map((item, i) => (
                    <tr key={i} className="text-zinc-700">
                      <td className="px-5 py-4 font-bold">{item.desc}</td>
                      <td className="px-5 py-4 text-center font-semibold">{item.hours}</td>
                      <td className="px-5 py-4 text-right font-semibold">{getSymbol()}{item.rate.toFixed(2)}</td>
                      <td className="px-5 py-4 text-right font-bold text-zinc-900">{getSymbol()}{(item.hours * item.rate).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals Section */}
            <div className="mt-8 flex justify-end">
              <div className="w-64 space-y-3.5 text-xs text-zinc-500 border-t-2 border-zinc-100 pt-4">
                <div className="flex justify-between font-semibold">
                  <span>Subtotal:</span>
                  <span className="text-zinc-900 font-bold">{getSymbol()}{subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                {showTax && (
                  <div className="flex justify-between font-semibold">
                    <span>Tax (15%):</span>
                    <span className="text-zinc-900 font-bold">{getSymbol()}{taxAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-black border-t border-zinc-100 pt-3.5">
                  <span className="text-zinc-900 uppercase tracking-wider">Total Due:</span>
                  <span className="text-zinc-900 font-black" style={{ color: brandColor }}>{getSymbol()}{total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>

            {/* Footers & Info */}
            <div className="mt-16 pt-8 border-t border-zinc-100 grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
              <div>
                {showPaymentInfo && (
                  <div className="space-y-1.5 text-[11px] text-zinc-400 bg-zinc-50 p-4 rounded-2xl border border-zinc-100">
                    <p className="font-black text-zinc-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5"><Landmark size={12} /> Settlement Details</p>
                    <p><strong className="text-zinc-700 font-semibold">Bank Name:</strong> {bankName}</p>
                    <p><strong className="text-zinc-700 font-semibold">Beneficiary:</strong> {accountName}</p>
                    <p><strong className="text-zinc-700 font-semibold">IBAN:</strong> {iban}</p>
                    <p><strong className="text-zinc-700 font-semibold">SWIFT/BIC:</strong> {swift}</p>
                  </div>
                )}
              </div>
              <div className="text-left md:text-right">
                {showNotes && (
                  <p className="text-[11px] font-bold text-zinc-400 italic">
                    "{footerText}"
                  </p>
                )}
                <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest mt-4">Invoice generated instantly using ClientOS</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
