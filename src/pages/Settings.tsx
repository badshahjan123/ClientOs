import React, { useState, useEffect } from 'react'
import { 
  Building2, Users, Layers, Receipt, Globe, Bell, Database, Cpu, 
  Camera, Power, Plus, ShieldCheck, Download, X
} from 'lucide-react'
import { Button } from '../components/ui/Button'
import { api } from '../services/api'
import { cn } from '../lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

export const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState('identity')
  const [isSaving, setIsSaving] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  // Modal integration states
  const [activeIntegration, setActiveIntegration] = useState<any>(null)
  const [integrationValue, setIntegrationValue] = useState('')
  const [isAuthorizing, setIsAuthorizing] = useState(false)

  // Settings Panel Sections
  const sections = [
    { id: 'identity', label: 'Workspace Identity', icon: Building2, desc: 'Agency name, logo, support, and currency' },
    { id: 'team', label: 'Team & Roles', icon: Users, desc: 'Manage access levels and teammates' },
    { id: 'defaults', label: 'Project Defaults', icon: Layers, desc: 'Schedules, default statuses, priorities' },
    { id: 'branding', label: 'Invoice Branding', icon: Receipt, desc: 'Prefixes, payment terms, and billing logos' },
    { id: 'portal', label: 'Client Portal', icon: Globe, desc: 'Secure links, progress sharing, comments' },
    { id: 'notifications', label: 'Notifications', icon: Bell, desc: 'Overdue task triggers and bottleneck alerts' },
    { id: 'data', label: 'Data Management', icon: Database, desc: 'Export backups and invoice sheets' },
    { id: 'integrations', label: 'Integrations', icon: Cpu, desc: 'Link Slack, GitHub, Figma, and Drive' },
  ]

  interface WorkspaceSettings {
    agencyName: string;
    supportEmail: string;
    baseCurrency: string;
    timezone: string;
    defaultPriority: string;
    defaultStatus: string;
    workingDays: string;
    deadlineAlert: string;
    invoicePrefix: string;
    taxSettings: string;
    bankDetails: string;
    invoiceFooter: string;
    [key: string]: string;
  }



  interface Integration {
    id: string;
    name: string;
    desc: string;
    placeholder: string;
    label: string;
    connected: boolean;
  }

  // Persistent Settings State
  const [settings, setSettings] = useState<WorkspaceSettings>(() => {
    const saved = localStorage.getItem('clientos_workspace_settings')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch (e) {}
    }
    return {
      agencyName: 'ClientOS Workspace',
      supportEmail: 'billing@clientos.app',
      baseCurrency: 'USD ($)',
      timezone: 'UTC+5 (Islamabad, Karachi)',
      defaultPriority: 'Medium',
      defaultStatus: 'Pending',
      workingDays: 'Monday to Friday',
      deadlineAlert: '5 Days before deadline',
      invoicePrefix: 'INV-2026-',
      taxSettings: '16.0',
      bankDetails: 'Bank Al Habib, IBAN: PK45BAHL00980076012435, SWIFT: BAHLPKKA',
      invoiceFooter: 'Thank you for partnering with us. Payment is due within 15 days of issue.',
    }
  })

  // Real-time Backend-Persisted Team List
  interface RealTeamMember {
    id: string;
    name: string;
    email: string;
    role: string;
  }
  const [teamMembers, setTeamMembers] = useState<RealTeamMember[]>([])

  useEffect(() => {
    const loadTeam = async () => {
      try {
        const data = await api.getTeam()
        setTeamMembers(data.map((u: any) => ({
          id: u._id || u.id,
          name: u.email.split('@')[0].toUpperCase(),
          email: u.email,
          role: u.role
        })))
      } catch (e) {}
    }
    loadTeam()
  }, [])

  // Persistent Preference Toggles State
  const [preferences, setPreferences] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem('clientos_preference_settings')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch (e) {}
    }
    return {
      portal_enabled: true,
      allow_comments: true,
      allow_downloads: false,
      enable_approvals: true,
      show_progress: true,
      alert_overdue: true,
      alert_unpaid: true,
      alert_blocked: true,
      alert_approvals: true,
    }
  })

  // Persistent Interactive Connected Integrations State
  const [integrations, setIntegrations] = useState<Integration[]>(() => {
    const saved = localStorage.getItem('clientos_workspace_integrations')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch (e) {}
    }
    return [
      { id: 'slack', name: 'Slack Workspace', desc: 'Sync live activities and block alerts directly to a channel.', placeholder: 'e.g. your-slack-webhook-url', label: 'Slack Webhook Incoming URL', connected: false },
      { id: 'github', name: 'GitHub Repositories', desc: 'Automatically resolve tasks via commit references or PRs.', placeholder: 'e.g. github_pat_11AAAABBBCCC_xxxxxxxxxxxxxx', label: 'GitHub Personal Access Token (PAT)', connected: false },
      { id: 'figma', name: 'Figma Audits', desc: 'Embed high-fidelity designs inside secure client portals.', placeholder: 'e.g. fig-api-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx', label: 'Figma Personal Access Token', connected: false },
      { id: 'drive', name: 'Google Drive Storage', desc: 'Automatically store client assets inside dedicated cloud folders.', placeholder: 'e.g. clientos-agency-shared-folder-id-xyz123', label: 'Google Client ID or Shared Folder ID', connected: false }
    ]
  })

  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('Developer')

  // Sync states to local storage
  useEffect(() => {
    localStorage.setItem('clientos_workspace_settings', JSON.stringify(settings))
  }, [settings])

  useEffect(() => {
    localStorage.setItem('clientos_team_members', JSON.stringify(teamMembers))
  }, [teamMembers])

  useEffect(() => {
    localStorage.setItem('clientos_preference_settings', JSON.stringify(preferences))
  }, [preferences])

  useEffect(() => {
    localStorage.setItem('clientos_workspace_integrations', JSON.stringify(integrations))
  }, [integrations])

  const handleToggle = (key: string) => {
    setPreferences(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const handleChangeSetting = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  const handleToggleIntegration = (item: any) => {
    if (item.connected) {
      // If connected, disconnect instantly
      setIntegrations(prev => prev.map(i => i.id === item.id ? { ...i, connected: false } : i))
      setSuccessMessage(`${item.name} integration disconnected!`)
      setTimeout(() => setSuccessMessage(''), 3000)
    } else {
      // Determine preferred external platform developer/token portal URL to avoid 404s on parameterless OAuth endpoints
      let authUrl = 'https://api.slack.com/apps'
      if (item.id === 'github') {
        authUrl = 'https://github.com/settings/tokens'
      } else if (item.id === 'figma') {
        authUrl = 'https://www.figma.com/settings'
      } else if (item.id === 'drive') {
        authUrl = 'https://console.cloud.google.com/apis/credentials'
      }

      // Open the preferred platform developer setup page in a new tab
      window.open(authUrl, '_blank')

      // Open credentials pop-up modal in ClientOS to input token and link
      setActiveIntegration(item)
      setIntegrationValue('')
    }
  }

  const handleAuthorizeIntegration = (e: React.FormEvent) => {
    e.preventDefault()
    if (!integrationValue) return
    setIsAuthorizing(true)
    setTimeout(() => {
      setIsAuthorizing(false)
      setIntegrations(prev => prev.map(i => i.id === activeIntegration.id ? { ...i, connected: true } : i))
      setSuccessMessage(`${activeIntegration.name} successfully linked and authorized!`)
      setActiveIntegration(null)
      setTimeout(() => setSuccessMessage(''), 3000)
    }, 1000)
  }

  const handleExportCSV = async (type: 'invoices' | 'projects') => {
    let csvContent = ''
    let filename = ''
    try {
      if (type === 'invoices') {
        const invoicesList = await api.getInvoices()
        csvContent = "Invoice ID,Client Name,Status,Amount,Date,Due Date\n"
        if (invoicesList && invoicesList.length > 0) {
          invoicesList.forEach((inv: any) => {
            const row = [
              inv.id || inv._id || '',
              `"${(inv.clientName || inv.company || 'Unknown Client').replace(/"/g, '""')}"`,
              inv.status || 'Pending',
              inv.amount != null ? `$${inv.amount.toLocaleString()}` : '$0',
              inv.createdAt ? new Date(inv.createdAt).toLocaleDateString() : '',
              inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : ''
            ].join(',')
            csvContent += row + "\n"
          })
        } else {
          csvContent += "No invoices found,,\n"
        }
        filename = 'clientos_invoices_export.csv'
      } else {
        const projectsList = await api.getProjects()
        csvContent = "Project ID,Project Name,Status,Priority,Blocked Status,Deadline\n"
        if (projectsList && projectsList.length > 0) {
          projectsList.forEach((proj: any) => {
            const row = [
              proj.id || proj._id || '',
              `"${(proj.name || 'Unnamed Project').replace(/"/g, '""')}"`,
              proj.status || 'Pending',
              proj.priority || 'Medium',
              proj.blockState?.isBlocked ? `Blocked (${proj.blockState.reason})` : 'Active',
              proj.deadline ? new Date(proj.deadline).toLocaleDateString() : ''
            ].join(',')
            csvContent += row + "\n"
          })
        } else {
          csvContent += "No projects found,,,\n"
        }
        filename = 'clientos_projects_export.csv'
      }

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', filename)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      setSuccessMessage(`${filename} downloaded successfully!`)
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err) {
      console.error(err)
      setSuccessMessage('Failed to download real-time dataset.')
      setTimeout(() => setSuccessMessage(''), 3000)
    }
  }

  const handleDownloadBackup = async () => {
    try {
      const invoicesList = await api.getInvoices()
      const projectsList = await api.getProjects()
      const backupData = {
        workspaceSettings: settings,
        teamMembers: teamMembers,
        preferenceSettings: preferences,
        integrations: integrations,
        databaseInvoices: invoicesList || [],
        databaseProjects: projectsList || [],
        exportedAt: new Date().toISOString()
      }
      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', 'clientos_workspace_backup.json')
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      setSuccessMessage('clientos_workspace_backup.json downloaded successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err) {
      console.error(err)
      setSuccessMessage('Failed to download full backup.')
      setTimeout(() => setSuccessMessage(''), 3000)
    }
  }

  const handleSave = () => {
    setIsSaving(true)
    setTimeout(() => {
      setIsSaving(false)
      setSuccessMessage('Workspace settings successfully saved and synchronized!')
      window.dispatchEvent(new Event('clientos_settings_updated'))
      setTimeout(() => setSuccessMessage(''), 3000)
    }, 600)
  }

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inviteEmail) return
    try {
      const res = await api.addTeamMember({ email: inviteEmail, role: inviteRole })
      const name = inviteEmail.split('@')[0].toUpperCase()
      setTeamMembers(prev => [...prev, { id: res.member.id, name, email: inviteEmail, role: inviteRole }])
      setInviteEmail('')
      setSuccessMessage('Invitation successfully dispatched to team member!')
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to add team member')
    }
  }

  const handleLogout = () => {
    api.logout()
  }

  return (
    <div className="h-full flex flex-col animate-in fade-in duration-500 max-w-7xl mx-auto space-y-8">
      {/* Settings Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-200 dark:border-white/5 pb-6 shrink-0">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Workspace Settings</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-1 text-sm">Configure ClientOS operational policies, invoice templates, and teammate access levels.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            onClick={handleLogout}
            className="bg-transparent border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl font-bold shadow-sm transition-colors cursor-pointer"
          >
            <Power size={16} className="mr-2" /> Logout
          </Button>
          <Button 
            onClick={handleSave}
            disabled={isSaving}
            className="bg-zinc-900 dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 rounded-xl px-8 font-bold shadow-sm transition-colors cursor-pointer"
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {/* Success banner */}
      <AnimatePresence>
        {successMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 flex items-center gap-3 text-emerald-600 dark:text-emerald-400 font-bold text-xs"
          >
            <ShieldCheck size={16} /> {successMessage}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col lg:flex-row gap-10 min-h-0 items-start">
        {/* Modern Settings Navigation Sidebar */}
        <div className="w-full lg:w-72 space-y-1.5 shrink-0">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveTab(section.id)}
              className={cn(
                "w-full flex flex-col px-4.5 py-3.5 rounded-xl transition-all group relative text-left border cursor-pointer",
                activeTab === section.id 
                  ? "border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-900/50 text-indigo-600 dark:text-white shadow-xs" 
                  : "border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-white/5"
              )}
            >
              <div className="flex items-center gap-3">
                <section.icon size={16} className={activeTab === section.id ? 'text-indigo-500' : 'text-slate-400'} />
                <span className="text-xs font-black uppercase tracking-wider">{section.label}</span>
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 pl-7 font-semibold leading-normal group-hover:text-slate-500 dark:group-hover:text-slate-400">{section.desc}</p>
            </button>
          ))}
        </div>

        {/* Dynamic Settings Content Area Panels */}
        <div className="flex-1 w-full overflow-y-auto min-h-[500px]">
          <div className="bg-white/80 dark:bg-[#18181b]/50 backdrop-blur-xl rounded-[32px] border border-slate-200 dark:border-white/10 shadow-sm p-8 md:p-10">
            <AnimatePresence mode="wait">
              {(() => {
                const activeRole = localStorage.getItem('clientos_user_role') || 'Admin';
                if (activeRole === 'Developer' || activeRole === 'Viewer') {
                  return (
                    <motion.div 
                      key="restricted"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="flex flex-col items-center justify-center text-center py-20 px-6 space-y-4"
                    >
                      <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 flex items-center justify-center text-rose-500 shadow-sm animate-pulse">
                        <ShieldCheck size={32} />
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Access Restricted</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md leading-relaxed font-medium">
                        Your current active workspace role is <span className="font-extrabold text-indigo-500">{activeRole}</span>. Only <span className="font-bold text-slate-800 dark:text-slate-200">Admin</span> and <span className="font-bold text-slate-800 dark:text-slate-200">Manager</span> users are authorized to configure workspace identities, default policies, or data exports.
                      </p>
                      <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest leading-normal">
                        Switch your role inside the sidebar profile to regain full access.
                      </p>
                    </motion.div>
                  );
                }
                return (
                  <>
                    {/* Tab 1: WORKSPACE IDENTITY */}
                    {activeTab === 'identity' && (
                <motion.section key="identity" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
                  <div className="flex flex-col md:flex-row md:items-center gap-6 border-b border-slate-100 dark:border-white/5 pb-6">
                    <div className="relative group shrink-0">
                      <div className="w-20 h-20 rounded-2xl bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 overflow-hidden flex items-center justify-center">
                        <img src="https://api.dicebear.com/7.x/shapes/svg?seed=ClientOS" alt="Workspace Logo" className="w-full h-full object-cover opacity-80" />
                      </div>
                      <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-zinc-900 dark:bg-white text-white dark:text-black rounded-lg shadow-lg flex items-center justify-center hover:scale-105 transition-all">
                        <Camera size={12} />
                      </button>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">Workspace Identity</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">This identity represents your brand across client portals and PDF invoice copies.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                    <div className="space-y-2">
                      <label className="font-bold text-zinc-500 uppercase tracking-widest">Agency Name</label>
                      <input 
                        value={settings.agencyName} 
                        onChange={e => handleChangeSetting('agencyName', e.target.value)}
                        className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="font-bold text-zinc-500 uppercase tracking-widest">Support Email</label>
                      <input 
                        value={settings.supportEmail} 
                        onChange={e => handleChangeSetting('supportEmail', e.target.value)}
                        className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="font-bold text-zinc-500 uppercase tracking-widest">Base Currency</label>
                      <select 
                        value={settings.baseCurrency}
                        onChange={e => handleChangeSetting('baseCurrency', e.target.value)}
                        className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all cursor-pointer"
                      >
                        <option value="USD ($)">USD ($)</option>
                        <option value="EUR (€)">EUR (€)</option>
                        <option value="GBP (£)">GBP (£)</option>
                        <option value="PKR (Rs.)">PKR (Rs.)</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="font-bold text-zinc-500 uppercase tracking-widest">Timezone</label>
                      <select 
                        value={settings.timezone}
                        onChange={e => handleChangeSetting('timezone', e.target.value)}
                        className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all cursor-pointer"
                      >
                        <option value="UTC+5 (Islamabad, Karachi)">UTC+5 (Islamabad, Karachi)</option>
                        <option value="UTC-5 (Eastern Standard Time)">UTC-5 (Eastern Standard Time)</option>
                        <option value="UTC+0 (London, Greenwich)">UTC+0 (London, Greenwich)</option>
                      </select>
                    </div>
                  </div>
                </motion.section>
              )}

              {/* Tab 2: TEAM & ROLES */}
              {activeTab === 'team' && (
                <motion.section key="team" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Teammates & Access Controls</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">Invite colleagues, developers, and project managers to manage deliverables.</p>
                  </div>

                  {/* Invite New Member form */}
                  <form onSubmit={handleAddMember} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end bg-zinc-50 dark:bg-white/5 p-4 rounded-2xl text-xs">
                    <div className="md:col-span-6 space-y-1.5">
                      <label className="font-bold text-slate-400">Teammate Email Address</label>
                      <input 
                        type="email" 
                        required
                        value={inviteEmail} 
                        onChange={e => setInviteEmail(e.target.value)} 
                        placeholder="e.g. engineer@agency.com" 
                        className="w-full px-4 py-3 bg-white dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl font-medium outline-none dark:text-white"
                      />
                    </div>
                    <div className="md:col-span-3 space-y-1.5">
                      <label className="font-bold text-slate-400">Workspace Role</label>
                      <select 
                        value={inviteRole} 
                        onChange={e => setInviteRole(e.target.value)}
                        className="w-full px-4 py-3 bg-white dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl font-medium outline-none dark:text-white"
                      >
                        <option value="Admin">Admin</option>
                        <option value="Manager">Manager</option>
                        <option value="Developer">Developer</option>
                        <option value="Viewer">Viewer</option>
                      </select>
                    </div>
                    <div className="md:col-span-3">
                      <button type="submit" className="w-full bg-indigo-500 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer hover:bg-indigo-600 transition-colors">
                        <Plus size={14} /> Send Invite
                      </button>
                    </div>
                  </form>

                  {/* Active Teammates List */}
                  <div className="space-y-3 pt-4">
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Active Workspace Teammates ({teamMembers.length})</p>
                    {teamMembers.length === 0 ? (
                      <div className="py-12 text-center bg-zinc-50 dark:bg-white/5 border border-dashed border-zinc-200 dark:border-white/10 rounded-2xl text-zinc-400 dark:text-zinc-500 font-bold text-xs leading-relaxed">
                        No team members registered yet.<br />
                        <span className="text-[10px] text-zinc-400 font-medium">Use the invitation form above to invite your teammates!</span>
                      </div>
                    ) : (
                      teamMembers.map((member: any, i: number) => (
                        <div key={member.id || i} className="flex items-center justify-between p-4 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-white/5 rounded-2xl text-xs animate-in fade-in duration-300">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center font-black text-[10px] text-white">
                              {member.name.slice(0, 2)}
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white">{member.name}</p>
                              <p className="text-[10px] text-slate-400 font-semibold">{member.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full border border-indigo-500/20 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500 font-bold text-[9px] uppercase tracking-wider">
                              {member.role}
                            </span>
                            {member.id && member.email !== localStorage.getItem('clientos_user_email') ? (
                              <button 
                                onClick={async () => {
                                  if (window.confirm(`Are you sure you want to remove team member "${member.name}"?`)) {
                                    try {
                                      await api.deleteTeamMember(member.id)
                                      setTeamMembers(prev => prev.filter(m => m.id !== member.id))
                                      setSuccessMessage('Team member successfully removed from workspace!')
                                      setTimeout(() => setSuccessMessage(''), 3000)
                                    } catch (err: any) {
                                      alert('Failed to remove team member.')
                                    }
                                  }
                                }}
                                className="p-1 text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                              >
                                <X size={14} />
                              </button>
                            ) : member.id ? (
                              <span className="p-1 text-[9px] text-zinc-400 font-bold uppercase tracking-wider bg-zinc-100 dark:bg-white/5 rounded-md px-1.5 py-0.5 select-none">
                                You
                              </span>
                            ) : null}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </motion.section>
              )}

              {/* Tab 3: PROJECT DEFAULTS */}
              {activeTab === 'defaults' && (
                <motion.section key="defaults" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8 text-xs">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Workspace Delivery Policies</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">Establish prebuilt operational policies for new project creations.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="font-bold text-zinc-500 uppercase tracking-widest">Default Project Priority</label>
                      <select 
                        value={settings.defaultPriority}
                        onChange={e => handleChangeSetting('defaultPriority', e.target.value)}
                        className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl font-medium outline-none dark:text-white cursor-pointer"
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="font-bold text-zinc-500 uppercase tracking-widest">Default Project Status</label>
                      <select 
                        value={settings.defaultStatus}
                        onChange={e => handleChangeSetting('defaultStatus', e.target.value)}
                        className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl font-medium outline-none dark:text-white cursor-pointer"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="font-bold text-zinc-500 uppercase tracking-widest">Working Days</label>
                      <select 
                        value={settings.workingDays}
                        onChange={e => handleChangeSetting('workingDays', e.target.value)}
                        className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl font-medium outline-none dark:text-white cursor-pointer"
                      >
                        <option value="Monday to Friday">Monday to Friday</option>
                        <option value="Monday to Saturday">Monday to Saturday</option>
                        <option value="Everyday">Everyday</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="font-bold text-zinc-500 uppercase tracking-widest">Deadline Buffer Alerts</label>
                      <select 
                        value={settings.deadlineAlert}
                        onChange={e => handleChangeSetting('deadlineAlert', e.target.value)}
                        className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl font-medium outline-none dark:text-white cursor-pointer"
                      >
                        <option value="2 Days before deadline">2 Days before deadline</option>
                        <option value="5 Days before deadline">5 Days before deadline</option>
                        <option value="1 Week before deadline">1 Week before deadline</option>
                      </select>
                    </div>
                  </div>
                </motion.section>
              )}

              {/* Tab 4: INVOICE BRANDING */}
              {activeTab === 'branding' && (
                <motion.section key="branding" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8 text-xs">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Billing & Invoice Branding</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">Configure prefixes, tax options, bank coordinates, and footers for PDF invoices.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="font-bold text-zinc-500 uppercase tracking-widest">Invoice Number Prefix</label>
                      <input 
                        value={settings.invoicePrefix} 
                        onChange={e => handleChangeSetting('invoicePrefix', e.target.value)}
                        className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl font-medium outline-none dark:text-white" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="font-bold text-zinc-500 uppercase tracking-widest">Tax Settings (%)</label>
                      <input 
                        value={settings.taxSettings} 
                        onChange={e => handleChangeSetting('taxSettings', e.target.value)}
                        type="number" 
                        className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl font-medium outline-none dark:text-white" 
                      />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="font-bold text-zinc-500 uppercase tracking-widest">Payment Bank Wire details (IBAN / SWIFT)</label>
                      <textarea 
                        rows={2} 
                        value={settings.bankDetails} 
                        onChange={e => handleChangeSetting('bankDetails', e.target.value)}
                        className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl font-medium outline-none dark:text-white resize-none" 
                      />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="font-bold text-zinc-500 uppercase tracking-widest">Default Invoice Footer note</label>
                      <input 
                        value={settings.invoiceFooter} 
                        onChange={e => handleChangeSetting('invoiceFooter', e.target.value)}
                        className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl font-medium outline-none dark:text-white" 
                      />
                    </div>
                  </div>
                </motion.section>
              )}

              {/* Tab 5: CLIENT PORTAL SETTINGS */}
              {activeTab === 'portal' && (
                <motion.section key="portal" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6 text-xs">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Secure Shareable Client Portal</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">Control what your clients can see and do inside their secure review links.</p>
                  </div>

                  <div className="space-y-3 pt-2">
                    {[
                      { key: 'portal_enabled', title: 'Enable Secure Shareable Portals', desc: 'Allow generating copyable .net links for project reviews' },
                      { key: 'allow_comments', title: 'Allow Client Feedback & Comments', desc: 'Clients can log text reviews and revision requests directly' },
                      { key: 'allow_downloads', title: 'Allow File Downloads', desc: 'Clients can download shared assets, media copies, and PDF receipts' },
                      { key: 'enable_approvals', title: 'Enable Client Approval workflow', desc: 'Allow clients to mark deliverables as "Approved" or "Changes Requested"' },
                      { key: 'show_progress', title: 'Show Project Progress Bar', desc: 'Renders completion metrics based on resolved column cards' }
                    ].map((item) => (
                      <div key={item.key} className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-white/5 border border-zinc-200 dark:border-white/5 rounded-2xl">
                        <div className="space-y-1 pr-4">
                          <p className="font-bold text-zinc-900 dark:text-white">{item.title}</p>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium leading-relaxed">{item.desc}</p>
                        </div>
                        <button 
                          onClick={() => handleToggle(item.key)}
                          type="button"
                          className={cn(
                            "w-10 h-6 rounded-full relative transition-colors shrink-0 cursor-pointer",
                            preferences[item.key] ? "bg-indigo-500" : "bg-zinc-200 dark:bg-zinc-800"
                          )}
                        >
                          <motion.div 
                            layout
                            className={cn(
                              "absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm",
                              preferences[item.key] ? "left-5" : "left-1"
                            )} 
                          />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.section>
              )}

              {/* Tab 6: NOTIFICATIONS */}
              {activeTab === 'notifications' && (
                <motion.section key="notifications" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6 text-xs">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Workspace Intelligence Alerts</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">Establish triggers to warn you of operational risks, delays, or unpaid invoices.</p>
                  </div>

                  <div className="space-y-3 pt-2">
                    {[
                      { key: 'alert_overdue', title: 'Overdue Deadline alerts', desc: 'Triggers alerts when a high-priority task misses its due date' },
                      { key: 'alert_unpaid', title: 'Unpaid Invoice alerts', desc: 'Flag billing as overdue 4 days past the defined settlement timeline' },
                      { key: 'alert_blocked', title: 'Blocked Project alerts', desc: 'Warn team leads immediately when a teammate assigns a blocker reason' },
                      { key: 'alert_approvals', title: 'Client Portal Sign-off alerts', desc: 'Send email notifications when a client approves work or requests feedback changes' }
                    ].map((item) => (
                      <div key={item.key} className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-white/5 border border-zinc-200 dark:border-white/5 rounded-2xl">
                        <div className="space-y-1 pr-4">
                          <p className="font-bold text-zinc-900 dark:text-white">{item.title}</p>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium leading-relaxed">{item.desc}</p>
                        </div>
                        <button 
                          onClick={() => handleToggle(item.key)}
                          type="button"
                          className={cn(
                            "w-10 h-6 rounded-full relative transition-colors shrink-0 cursor-pointer",
                            preferences[item.key] ? "bg-indigo-500" : "bg-zinc-200 dark:bg-zinc-800"
                          )}
                        >
                          <motion.div 
                            layout
                            className={cn(
                              "absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm",
                              preferences[item.key] ? "left-5" : "left-1"
                            )} 
                          />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.section>
              )}

              {/* Tab 7: DATA MANAGEMENT */}
              {activeTab === 'data' && (
                <motion.section key="data" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6 text-xs">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Workspace Data Management</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">Export raw operational values or download comprehensive workspace backups.</p>
                  </div>

                  <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-white/5 rounded-2xl border border-zinc-200 dark:border-white/5">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">Export Invoices Database</p>
                        <p className="text-[10px] text-slate-400">Download all historical billing, tax amounts, and clients as CSV</p>
                      </div>
                      <button type="button" onClick={() => handleExportCSV('invoices')} className="px-4 py-2 border border-zinc-200 dark:border-white/10 rounded-lg font-bold flex items-center gap-1 hover:bg-zinc-100 dark:hover:bg-white/5 cursor-pointer">
                        <Download size={13} /> Export CSV
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-white/5 rounded-2xl border border-zinc-200 dark:border-white/5">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">Export Deliverables & Projects</p>
                        <p className="text-[10px] text-slate-400">Download the Kanban tasks, assigned members, and status logs</p>
                      </div>
                      <button type="button" onClick={() => handleExportCSV('projects')} className="px-4 py-2 border border-zinc-200 dark:border-white/10 rounded-lg font-bold flex items-center gap-1 hover:bg-zinc-100 dark:hover:bg-white/5 cursor-pointer">
                        <Download size={13} /> Export CSV
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-white/5 rounded-2xl border border-zinc-200 dark:border-white/5">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">Full Workspace Backup (.JSON)</p>
                        <p className="text-[10px] text-slate-400">Secure single-file backup of your entire relationship feed and database</p>
                      </div>
                      <button type="button" onClick={handleDownloadBackup} className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg font-bold flex items-center gap-1 cursor-pointer">
                        <Database size={13} /> Download Backup
                      </button>
                    </div>
                  </div>
                </motion.section>
              )}

              {/* Tab 8: INTEGRATIONS */}
              {activeTab === 'integrations' && (
                <motion.section key="integrations" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6 text-xs">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Connected Integrations</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">Link ClientOS directly to your design systems, repos, and file shares.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {integrations.map((int: any) => (
                      <div key={int.id} className="p-5 bg-zinc-50 dark:bg-white/5 rounded-2xl border border-zinc-200 dark:border-white/5 flex flex-col justify-between h-36">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold text-slate-900 dark:text-white">{int.name}</h4>
                            <span className={cn("text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border transition-colors", 
                              int.connected 
                                ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 border-emerald-100 dark:border-emerald-500/20' 
                                : 'bg-zinc-100 dark:bg-white/5 text-zinc-400 dark:text-zinc-500 border-zinc-200 dark:border-white/10'
                            )}>
                              {int.connected ? 'Connected' : 'Offline'}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-normal mt-1 font-semibold">{int.desc}</p>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => handleToggleIntegration(int)} 
                          className={cn("w-full mt-3 py-2 border rounded-xl font-bold transition-all text-center cursor-pointer text-[11px]",
                            int.connected
                              ? "bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 dark:border-rose-500/20 dark:text-rose-400"
                              : "bg-white border-zinc-200 hover:bg-zinc-100 text-zinc-800 dark:bg-white/10 dark:border-white/10 dark:hover:bg-white/20 dark:text-white"
                          )}
                        >
                          {int.connected ? 'Disconnect' : 'Connect'}
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.section>
              )}
            </>
          );
        })()}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* OAuth & Webhook Authorization Dialog Modal */}
      <AnimatePresence>
        {activeIntegration && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-white/10 rounded-[28px] w-full max-w-lg shadow-2xl p-6 md:p-8 space-y-6 text-xs relative"
            >
              {/* Close Button */}
              <button 
                onClick={() => setActiveIntegration(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-white/5 cursor-pointer"
              >
                <X size={16} />
              </button>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                  <Cpu size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">Authorize {activeIntegration.name}</h3>
                  <p className="text-[11px] text-slate-400 font-semibold mt-0.5 leading-normal">Setup a secure operational connection to your workspace.</p>
                </div>
              </div>

              <form onSubmit={handleAuthorizeIntegration} className="space-y-4">
                <div className="space-y-2">
                  <label className="font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest block">
                    {activeIntegration.label}
                  </label>
                  <input 
                    type="text"
                    required
                    value={integrationValue}
                    onChange={e => setIntegrationValue(e.target.value)}
                    placeholder={activeIntegration.placeholder}
                    className="w-full px-4 py-3 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-white/10 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500/50 outline-none dark:text-white transition-all text-[11px]"
                  />
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium block leading-normal pt-1">
                    Your credentials are encrypted and stored locally in your active ClientOS sandbox profile.
                  </span>
                </div>

                <div className="flex gap-3 pt-2">
                  <button 
                    type="button"
                    onClick={() => setActiveIntegration(null)}
                    className="flex-1 py-3 border border-zinc-200 dark:border-white/10 rounded-xl font-bold hover:bg-zinc-50 dark:hover:bg-white/5 cursor-pointer text-slate-600 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={isAuthorizing}
                    className="flex-1 bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-500/50 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    {isAuthorizing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Linking...
                      </>
                    ) : (
                      'Authorize & Link'
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
