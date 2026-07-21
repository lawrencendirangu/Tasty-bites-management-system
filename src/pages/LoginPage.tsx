import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({
    email: '',
    password: '',
    rememberMe: true,
  })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) {
    return <Navigate to="/app/dashboard" replace />
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')

    const result = await login(form)

    setBusy(false)

    if (!result.ok) {
      setError(result.message ?? 'Invalid credentials')
      return
    }

    if (result.message) setMessage(result.message)

    const fromState = location.state as { from?: { pathname?: string } } | null
    const from = fromState?.from?.pathname ?? '/app/dashboard'
    navigate(from, { replace: true })
  }

  return (
    <section className="relative grid min-h-screen place-items-center overflow-hidden bg-[radial-gradient(circle_at_top,_#14345e_0%,_#07101d_45%,_#04070d_100%)] p-4 text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(110deg,rgba(14,165,233,.14),transparent_35%,rgba(59,130,246,.16)_70%,transparent)]" />
      <form onSubmit={handleSubmit} className="glass reveal relative w-full max-w-md rounded-3xl border border-sky-500/25 p-7">
        <p className="font-display text-2xl font-semibold">Tasty Bites Management</p>
        <p className="mt-1 text-sm text-slate-400">Secure sign in for restaurant operations.</p>

        <label className="mt-6 block text-sm text-slate-300">Email</label>
        <input
          value={form.email}
          onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
          className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2 outline-none ring-sky-500/40 transition focus:ring"
          placeholder="your.email@company.com"
          type="email"
          required
        />

        <label className="mt-4 block text-sm text-slate-300">Password</label>
        <input
          value={form.password}
          onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
          className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2 outline-none ring-sky-500/40 transition focus:ring"
          placeholder="Enter your password"
          type="password"
          required
        />

        <div className="mt-4 flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-slate-300">
            <input
              checked={form.rememberMe}
              onChange={(e) => setForm((prev) => ({ ...prev, rememberMe: e.target.checked }))}
              type="checkbox"
              className="h-4 w-4 rounded border-slate-500 bg-slate-900"
            />
            Remember me
          </label>
          <Link to="/forgot-password" className="text-sky-300 hover:text-sky-200">
            Forgot password?
          </Link>
        </div>

        {error ? <p className="mt-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</p> : null}
        {message ? <p className="mt-4 rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">{message}</p> : null}

        <button
          type="submit"
          disabled={busy}
          className="mt-6 w-full rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 font-medium text-white transition hover:brightness-110 disabled:opacity-60"
        >
          {busy ? 'Signing in...' : 'Login'}
        </button>

        <p className="mt-4 text-xs text-slate-500">
          Enter your own email credentials. If Supabase auth is enabled, this will sign into your live account.
        </p>
      </form>
    </section>
  )
}
