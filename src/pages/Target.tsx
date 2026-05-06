import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'

export const Target: React.FC = () => {
  const navigate = useNavigate()

  useEffect(() => {
    console.log('[TARGET] Redirecting to Automation...')
    navigate('/automation', { replace: true })
  }, [navigate])

  return (
    <div className="h-[80vh] w-full flex flex-col items-center justify-center gap-4">
      <Loader2 className="w-10 h-10 text-slate-300 animate-spin" />
      <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Migrating to Automation Builder...</p>
    </div>
  )
}

export default Target
