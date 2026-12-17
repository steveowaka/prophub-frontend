import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import { GoogleLogin } from '@react-oauth/google'
import { Home } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'

function Register() {
  const { user, register, loginWithGoogle, isAuthenticated, loading } = useAuth()

  const [role, setRole] = useState('landlord')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && isAuthenticated) {
  return <Navigate to={user?.role === 'tenant' ? '/tenant-access' : '/'} replace />
  }
  function validate() {
    const errors = {}
    if (!fullName.trim()) {
      errors.fullName = 'Full name is required'
    }
    if (!email.trim()) {
      errors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Enter a valid email address'
    }
    if (!password) {
      errors.password = 'Password is required'
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters'
    }
    if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match'
    }
    return errors
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setServerError('')

    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    try {
      await register(fullName.trim(), email.trim(), password, role)
    } catch (err) {
      setServerError(err.message || 'Registration failed')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleGoogleSuccess(credentialResponse) {
    setServerError('')
    if (!credentialResponse?.credential) {
      setServerError('Google sign-in did not return a credential')
      return
    }

    setSubmitting(true)
    try {
      await loginWithGoogle(credentialResponse.credential)
    } catch (err) {
      setServerError(err.message || 'Google sign-in failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-10">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="mb-6 flex flex-col items-center gap-2">
          <div className="flex size-11 items-center justify-center rounded-xl bg-navy-900 text-sky">
            <Home size={22} />
          </div>
          <h1 className="font-heading text-2xl font-medium text-text">Create your account</h1>
          <p className="text-sm text-muted">
            {role === 'tenant'
              ? 'Use the email your landlord added to your profile'
              : 'Start managing your rentals on PropHub'}
          </p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            {serverError && (
              <div
                role="alert"
                className="rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger"
              >
                {serverError}
              </div>
            )}

            {/* Role Toggle */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-text">I am a</label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRole('landlord')}
                  aria-pressed={role === 'landlord'}
                  className={`cursor-pointer rounded-lg border px-4 py-2 text-sm font-medium transition ${
                    role === 'landlord'
                      ? 'border-navy-900 bg-navy-900 text-white'
                      : 'border-border bg-white text-text hover:bg-bg'
                  }`}
                >
                  Landlord
                </button>
                <button
                  type="button"
                  onClick={() => setRole('tenant')}
                  aria-pressed={role === 'tenant'}
                  className={`cursor-pointer rounded-lg border px-4 py-2 text-sm font-medium transition ${
                    role === 'tenant'
                      ? 'border-navy-900 bg-navy-900 text-white'
                      : 'border-border bg-white text-text hover:bg-bg'
                  }`}
                >
                  Tenant
                </button>
              </div>
            </div>

            <Input
              label="Full name"
              type="text"
              name="fullName"
              autoComplete="name"
              placeholder={role === 'tenant' ? 'Grace Wanjiru' : 'Jane Doe'}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              error={fieldErrors.fullName}
            />

            <Input
              label="Email address"
              type="email"
              name="email"
              autoComplete="email"
              placeholder={role === 'tenant' ? 'tenant@example.com' : 'landlord@example.com'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
            />

            <Input
              label="Password"
              type="password"
              name="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              hint="Must be at least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
            />

            <Input
              label="Confirm password"
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={fieldErrors.confirmPassword}
            />

            <Button type="submit" disabled={submitting} className="mt-1 w-full cursor-pointer">
              {submitting ? 'Creating account...' : 'Create account'}
            </Button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs font-medium uppercase text-muted">or</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          {/* Google Sign-Up */}
          <div className="flex justify-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setServerError('Google sign-in was cancelled or failed')}
              text="signup_with"
              width="360"
            />
          </div>

          <p className="mt-5 text-center text-sm text-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-primary underline underline-offset-2 hover:text-navy-700">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  )
}

export default Register