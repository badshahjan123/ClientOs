import React from 'react'
import { Briefcase } from 'lucide-react'

interface AuthLayoutProps {
  children: React.ReactNode
  title: string
  subtitle: string
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen w-full flex bg-[#F8FAFC] dark:bg-zinc-950">
      {/* Left: Form Side */}
      <div className="w-full lg:w-[55%] flex flex-col items-center justify-center p-8 lg:p-24 animate-in fade-in duration-700">
        <div className="w-full max-w-md space-y-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-zinc-900 dark:bg-white rounded-xl flex items-center justify-center shadow-lg transform rotate-3">
              <Briefcase size={22} className="text-white dark:text-black" />
            </div>
            <span className="font-black text-2xl tracking-tighter text-zinc-900 dark:text-white uppercase italic">ClientOS</span>
          </div>

          <div>
            <h1 className="text-3xl font-black text-zinc-900 dark:text-white tracking-tight">{title}</h1>
            <p className="text-zinc-500 dark:text-zinc-400 font-medium mt-2">{subtitle}</p>
          </div>

          {children}
        </div>
      </div>

      {/* Right: Branding Side */}
      <div className="hidden lg:flex w-[45%] bg-zinc-950 relative overflow-hidden items-center justify-center p-12">
        {/* Abstract shapes for premium feel */}
        <div className="absolute top-[-10%] right-[-10%] w-[80%] h-[80%] rounded-full bg-linear-to-br from-indigo-500/20 to-transparent blur-3xl"></div>
        <div className="absolute bottom-[-5%] left-[-5%] w-[60%] h-[60%] rounded-full bg-linear-to-tr from-purple-500/10 to-transparent blur-3xl"></div>
        
        <div className="relative z-10 text-center space-y-8 max-w-lg">
          <div className="w-24 h-24 bg-white rounded-3xl mx-auto flex items-center justify-center shadow-[0_0_50px_rgba(255,255,255,0.1)]">
            <Briefcase size={48} className="text-black" />
          </div>
          <div className="space-y-4">
            <h2 className="text-4xl font-black text-white tracking-tight leading-tight">
              Scale your agency <br /> 
              <span className="text-indigo-400">without friction.</span>
            </h2>
            <p className="text-zinc-400 text-lg font-medium leading-relaxed">
              The world's most powerful, premium agency workspace and CRM for scaling modern creative studios and SaaS platforms.
            </p>
          </div>
          
          <div className="grid grid-cols-3 gap-8 pt-12 border-t border-white/10">
            <div>
              <p className="text-2xl font-bold text-white">99.9%</p>
              <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mt-1">Uptime</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">24/7</p>
              <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mt-1">Support</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">10x</p>
              <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mt-1">Efficiency</p>
            </div>
          </div>
        </div>

        {/* Decorative circuit pattern overlay */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#ffffff 0.5px, transparent 0.5px)', backgroundSize: '24px 24px' }}></div>
      </div>
    </div>
  )
}
