import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Zap } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button }  from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Input }   from '@/components/ui/Input'
import { useAuth } from '@/context/AuthContext'

// ── Zod schemas ────────────────────────────────────────────────────────────

const loginSchema = z.object({
  email:    z.string().trim().email('Enter a valid email').max(120),
  password: z.string().min(1, 'Password is required').max(128),
})

const registerSchema = z.object({
  name:     z.string().trim().min(2, 'Name must be at least 2 characters').max(50),
  email:    z.string().trim().toLowerCase().email('Enter a valid email').max(120),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .refine((v) => /[a-zA-Z]/.test(v) && /\d/.test(v), {
      message: 'Password must contain at least one letter and one number',
    }),
  title:         z.string().trim().min(2).max(60).optional().or(z.literal('')),
  workspaceName: z.string().trim().min(2).max(50).optional().or(z.literal('')),
})

// ── Component ───────────────────────────────────────────────────────────────

export default function LoginPage() {
  const { login, register: registerUser, setError: setAuthError } = useAuth()
  const [mode, setMode]       = useState('login')   // 'login' | 'register'
  const [submitError, setSubmitError] = useState('')

  const schema = mode === 'login' ? loginSchema : registerSchema

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) })

  async function onSubmit(data) {
    setSubmitError('')
    setAuthError(null)
    try {
      if (mode === 'login') {
        await login(data.email, data.password)
      } else {
        await registerUser({
          name:          data.name,
          email:         data.email,
          password:      data.password,
          title:         data.title         || undefined,
          workspaceName: data.workspaceName || undefined,
        })
      }
    } catch (err) {
      setSubmitError(err.message ?? 'Something went wrong. Please try again.')
    }
  }

  function switchMode(next) {
    setMode(next)
    setSubmitError('')
    reset()
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      {/* Brand */}
      <div className="flex items-center gap-2 mb-8">
        <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow">
          <Zap className="w-5 h-5 text-white" fill="white" />
        </div>
        <span className="font-bold text-xl text-gray-900">
          PulseWorks <span className="text-indigo-600">AI</span>
        </span>
      </div>

      <Card className="w-full max-w-md shadow-md">
        <CardHeader>
          <CardTitle className="text-base">
            {mode === 'login' ? 'Sign in to your workspace' : 'Create your account'}
          </CardTitle>
          <CardDescription>
            {mode === 'login'
              ? 'Enter your email and password to continue.'
              : 'Fill in the details below to get started.'}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">

            {/* Register-only fields */}
            {mode === 'register' && (
              <>
                <Input
                  label="Full Name"
                  placeholder="Alex Morgan"
                  error={errors.name?.message}
                  {...register('name')}
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Job Title (optional)"
                    placeholder="Engineer"
                    error={errors.title?.message}
                    {...register('title')}
                  />
                  <Input
                    label="Workspace (optional)"
                    placeholder="Acme Corp"
                    error={errors.workspaceName?.message}
                    {...register('workspaceName')}
                  />
                </div>
              </>
            )}

            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Password"
              type="password"
              placeholder={mode === 'register' ? 'Min 8 chars with a letter and number' : '••••••••'}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              error={errors.password?.message}
              {...register('password')}
            />

            {/* Role notice for registration */}
            {mode === 'register' && (
              <p className="text-xs text-gray-400 -mt-1">
                New accounts are created with <strong>Member</strong> role. An admin can promote you later.
              </p>
            )}

            {/* Submission error */}
            {submitError && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {submitError}
              </p>
            )}

            <Button type="submit" disabled={isSubmitting} className="w-full mt-1">
              {isSubmitting
                ? <><Loader2 className="w-4 h-4 animate-spin" /> {mode === 'login' ? 'Signing in…' : 'Creating account…'}</>
                : mode === 'login' ? 'Sign in' : 'Create account'
              }
            </Button>
          </form>

          {/* Switch mode */}
          <p className="text-xs text-gray-500 text-center mt-5">
            {mode === 'login' ? (
              <>Don't have an account?{' '}
                <button onClick={() => switchMode('register')} className="text-indigo-600 hover:underline font-medium">
                  Sign up
                </button>
              </>
            ) : (
              <>Already have an account?{' '}
                <button onClick={() => switchMode('login')} className="text-indigo-600 hover:underline font-medium">
                  Sign in
                </button>
              </>
            )}
          </p>
        </CardContent>
      </Card>

      <p className="text-xs text-gray-400 mt-6 text-center max-w-xs">
        Authentication uses secure HttpOnly cookies. Your credentials are never stored in the browser.
      </p>
    </div>
  )
}
