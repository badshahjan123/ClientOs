import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react'
import { AuthLayout } from '../layouts/AuthLayout'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSent, setIsSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      const response = await fetch('http://localhost:5000/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to request recovery link');
      }
      setIsSent(true)
    } catch (err: any) {
      alert(err.message || 'An error occurred while dispatching the password reset email.');
    } finally {
      setIsLoading(false)
    }
  }

  if (isSent) {
    return (
      <AuthLayout 
        title="Check your email" 
        subtitle={`We've sent a password reset link to ${email}`}
      >
        <div className="space-y-8">
          <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-950/20 rounded-2xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-sm border border-emerald-100 dark:border-emerald-500/10">
            <CheckCircle2 size={32} />
          </div>
          <div className="space-y-4">
            <p className="text-zinc-500 dark:text-zinc-400 font-medium text-sm leading-relaxed">
              Didn't receive the email? Check your spam folder or try again in a few minutes.
            </p>
            <Button 
              variant="outline" 
              className="w-full h-14 rounded-2xl border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white font-bold text-sm bg-transparent hover:bg-zinc-50 dark:hover:bg-white/5"
              onClick={() => setIsSent(false)}
            >
              Try another email
            </Button>
          </div>
          <Link to="/login" className="flex items-center justify-center gap-2 text-sm font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors">
            <ArrowLeft size={16} />
            Back to login
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout 
      title="Reset password" 
      subtitle="Enter your email to receive a recovery link"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-widest ml-1">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" size={18} />
            <Input 
              type="email"
              placeholder="name@company.com"
              className="pl-12 h-14 rounded-2xl border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-900/50 text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <Button 
          type="submit" 
          disabled={isLoading}
          className="w-full h-14 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-black font-bold text-base shadow-lg hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all flex items-center justify-center gap-3"
        >
          {isLoading ? <Loader2 size={20} className="animate-spin" /> : 'Send Reset Link'}
        </Button>

        <Link to="/login" className="flex items-center justify-center gap-2 text-sm font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors pt-4">
          <ArrowLeft size={16} />
          Back to login
        </Link>
      </form>
    </AuthLayout>
  )
}
