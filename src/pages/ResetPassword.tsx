import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, Loader2, CheckCircle2 } from 'lucide-react'
import { AuthLayout } from '../layouts/AuthLayout'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'

export const ResetPassword: React.FC = () => {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      setIsSuccess(true)
      setTimeout(() => navigate('/login'), 2000)
    }, 1500)
  }

  if (isSuccess) {
    return (
      <AuthLayout 
        title="Password reset" 
        subtitle="Your password has been successfully updated"
      >
        <div className="space-y-8 flex flex-col items-center">
          <div className="w-16 h-16 bg-[#e2ff43] rounded-2xl flex items-center justify-center text-black shadow-lg shadow-black/5 animate-bounce">
            <CheckCircle2 size={32} />
          </div>
          <p className="text-slate-500 font-medium text-center">
            Redirecting you to login...
          </p>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout 
      title="Create new password" 
      subtitle="Enter your new password below"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">New Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <Input 
                type="password"
                placeholder="••••••••"
                className="pl-12 h-14 rounded-2xl border-slate-200 bg-white shadow-sm focus:border-black/10 transition-all font-medium"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Confirm New Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <Input 
                type="password"
                placeholder="••••••••"
                className="pl-12 h-14 rounded-2xl border-slate-200 bg-white shadow-sm focus:border-black/10 transition-all font-medium"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        <Button 
          type="submit" 
          disabled={isLoading}
          className="w-full h-14 rounded-2xl bg-black text-[#e2ff43] font-bold text-lg shadow-xl shadow-black/10 hover:opacity-90 transition-all gap-3"
        >
          {isLoading ? <Loader2 size={20} className="animate-spin" /> : 'Reset Password'}
        </Button>
      </form>
    </AuthLayout>
  )
}
