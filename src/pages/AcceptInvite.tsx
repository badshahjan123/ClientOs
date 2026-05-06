import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { Lock, Loader2, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react'
import { AuthLayout } from '../layouts/AuthLayout'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { cn } from '../lib/utils'

export const AcceptInvite: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')

  const [invitationDetails, setInvitationDetails] = useState<{ email: string; businessName: string; role: string } | null>(null)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const isLengthValid = password.length >= 6
  const hasCapital = /[A-Z]/.test(password)
  const hasNumber = /\d/.test(password)

  useEffect(() => {
    if (!token) {
      setError('No invitation token found in link.')
      setIsLoading(false)
      return
    }

    const verifyToken = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/auth/invitation/${token}`)
        const data = await response.json()
        if (!response.ok) {
          throw new Error(data.message || 'Invitation is invalid or has expired.')
        }
        setInvitationDetails(data)
      } catch (err: any) {
        setError(err.message || 'Failed to verify invitation.')
      } finally {
        setIsLoading(false)
      }
    }

    verifyToken()
  }, [token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!isLengthValid || !hasCapital || !hasNumber) {
      setError('Password does not meet all complexity requirements.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch('http://localhost:5000/api/auth/accept-invite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ token, password })
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || 'Failed to activate your account.')
      }

      // Securely store the token and login
      localStorage.setItem('clientos_token', data.token)
      localStorage.setItem('clientos_user_email', data.user.email)
      localStorage.setItem('clientos_user_role', data.user.role)
      localStorage.setItem('clientos_business_name', data.user.businessName)

      navigate('/')
    } catch (err: any) {
      setError(err.message || 'Failed to set password.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <AuthLayout title="Verifying Invitation" subtitle="Securing your onboarding tunnel...">
        <div className="flex flex-col items-center justify-center py-12 gap-4">
          <Loader2 size={40} className="animate-spin text-indigo-500" />
          <p className="text-zinc-400 dark:text-zinc-500 text-xs font-bold uppercase tracking-widest">Validating with Database</p>
        </div>
      </AuthLayout>
    )
  }

  if (error && !invitationDetails) {
    return (
      <AuthLayout title="Onboarding Blocked" subtitle="Something went wrong with your token.">
        <div className="space-y-6 text-center">
          <div className="w-16 h-16 bg-rose-50 dark:bg-rose-950/20 rounded-2xl flex items-center justify-center text-rose-500 mx-auto shadow-sm border border-rose-100 dark:border-rose-500/10">
            <AlertCircle size={32} />
          </div>
          <div className="space-y-2">
            <h4 className="font-bold text-zinc-900 dark:text-white text-base">Invalid Invitation Link</h4>
            <p className="text-zinc-500 dark:text-zinc-400 text-xs font-medium leading-relaxed max-w-sm mx-auto">
              {error} Please contact your workspace administrator to request a fresh invitation link.
            </p>
          </div>
          <Link to="/login" className="inline-block text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline pt-4">
            Back to login screen
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout 
      title={`Join ${invitationDetails?.businessName}`} 
      subtitle={`Set up your profile as a ${invitationDetails?.role}`}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="flex items-center gap-3 p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 text-sm font-semibold rounded-2xl">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-4">
          <div className="p-4 bg-zinc-50 dark:bg-white/5 border border-zinc-150 dark:border-white/5 rounded-2xl text-xs space-y-1">
            <p className="text-zinc-400 dark:text-zinc-500 uppercase tracking-widest text-[9px] font-black">Your Registered Email</p>
            <p className="font-bold text-zinc-800 dark:text-zinc-100 font-mono">{invitationDetails?.email}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-widest ml-1">Choose Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" size={18} />
                <Input 
                  type="password"
                  placeholder="••••••••"
                  className="pl-12 h-14 rounded-2xl border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-900/50 text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-widest ml-1">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" size={18} />
                <Input 
                  type="password"
                  placeholder="••••••••"
                  className="pl-12 h-14 rounded-2xl border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-900/50 text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          {/* Real-time Password Requirements Checklist */}
          {password && (
            <div className="p-3.5 bg-zinc-50 dark:bg-white/5 rounded-2xl border border-zinc-100 dark:border-white/5 space-y-2 text-[10.5px] font-semibold animate-in fade-in slide-in-from-top-2 duration-300">
              <p className="text-zinc-400 dark:text-zinc-500 uppercase tracking-widest text-[9px] font-black">Password Requirements</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div className="flex items-center gap-1.5">
                  <span className={cn("w-1.5 h-1.5 rounded-full transition-colors", isLengthValid ? "bg-emerald-500" : "bg-rose-500")} />
                  <span className={isLengthValid ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400 dark:text-zinc-500"}>Min 6 Characters</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={cn("w-1.5 h-1.5 rounded-full transition-colors", hasCapital ? "bg-emerald-500" : "bg-rose-500")} />
                  <span className={hasCapital ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400 dark:text-zinc-500"}>1 Capital Letter</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={cn("w-1.5 h-1.5 rounded-full transition-colors", hasNumber ? "bg-emerald-500" : "bg-rose-500")} />
                  <span className={hasNumber ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400 dark:text-zinc-500"}>1 Number</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <Button 
          type="submit" 
          disabled={isSubmitting}
          className="w-full h-14 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-black font-bold text-base shadow-lg hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all flex items-center justify-center gap-3"
        >
          {isSubmitting ? <Loader2 size={20} className="animate-spin" /> : 'Activate Account & Join'}
        </Button>
      </form>
    </AuthLayout>
  )
}
