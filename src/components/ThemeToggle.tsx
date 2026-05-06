import React, { useEffect, useState } from 'react'
import { Sun, Moon } from 'lucide-react'

export const ThemeToggle: React.FC = () => {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark') || 
             localStorage.getItem('theme') === 'dark'
    }
    return false
  })

  useEffect(() => {
    const root = window.document.documentElement
    if (isDark) {
      root.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      root.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [isDark])

  return (
    <button
      onClick={() => setIsDark(!isDark)}
      className="relative w-12 h-6 rounded-full bg-slate-100 dark:bg-slate-800 transition-colors duration-300 flex items-center px-1"
    >
      <div className={`w-4 h-4 rounded-full transition-all duration-300 flex items-center justify-center ${
        isDark ? 'translate-x-6 bg-indigo-600 text-white' : 'translate-x-0 bg-white text-slate-400 shadow-sm'
      }`}>
        {isDark ? <Moon size={10} fill="currentColor" /> : <Sun size={10} />}
      </div>
    </button>
  )
}
