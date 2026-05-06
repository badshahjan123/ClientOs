import React from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'destructive' | 'neon'
  size?: 'sm' | 'md' | 'lg' | 'icon'
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  className, 
  variant = 'primary', 
  size = 'md',
  ...props 
}) => {
  const variants = {
    // Design Monks: Black background, White text (Neon accents)
    primary: 'bg-black text-white shadow-2xl hover:bg-slate-800 active:scale-[0.98] border border-transparent',
    
    // Design Monks: Soft white, Black text
    secondary: 'bg-white text-black border border-slate-200 shadow-sm hover:bg-slate-50 active:scale-[0.98]',
    
    // Design Monks: Neon background, Black text
    neon: 'bg-[#e2ff43] text-black font-black shadow-[0_0_20px_rgba(226,255,67,0.3)] hover:bg-[#d4f03c] active:scale-[0.98]',
    
    ghost: 'hover:bg-slate-100 text-slate-500 hover:text-black',
    outline: 'bg-transparent border border-slate-200 text-slate-900 hover:bg-slate-50 active:scale-[0.98]',
    destructive: 'bg-rose-500 text-white shadow-lg shadow-rose-500/20 hover:bg-rose-600 active:scale-[0.98]',
  }

  const sizes = {
    sm: 'px-4 py-2 text-[10px] uppercase tracking-widest font-black',
    md: 'px-6 py-3 text-[11px] uppercase tracking-widest font-black',
    lg: 'px-10 py-4 text-[12px] uppercase tracking-widest font-black',
    icon: 'p-3',
  }

  return (
    <button 
      className={cn(
        "relative z-10 rounded-[20px] transition-all duration-200 flex items-center justify-center gap-3 disabled:opacity-50 disabled:pointer-events-none select-none",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
