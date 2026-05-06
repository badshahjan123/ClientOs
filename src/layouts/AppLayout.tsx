import React from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { CommandBar } from '../components/CommandBar'

export const AppLayout: React.FC = () => {
  return (
    <div className="h-screen flex bg-zinc-50 dark:bg-[#09090b] text-zinc-900 dark:text-zinc-50 transition-colors font-sans overflow-hidden relative">
      {/* Ambient glowing orbs for SaaS feel */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/15 dark:bg-indigo-500/10 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[40%] bg-purple-500/15 dark:bg-purple-500/10 blur-[140px] rounded-full pointer-events-none" />
      
      <Sidebar />
      <main className="flex-1 relative z-10 w-full overflow-y-auto">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-8 pb-24">
          <Outlet />
        </div>
      </main>
      <CommandBar />
    </div>
  )
}
