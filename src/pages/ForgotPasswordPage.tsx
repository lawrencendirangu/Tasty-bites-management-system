import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    const result = await requestPasswordReset(email)
    setMessage(result.message)
    setBusy(false)
  }

  return (
    <section className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_top,_#14345e_0%,_#07101d_45%,_#04070d_100%)] p-4 text-slate-100">
      <form onSubmit={onSubmit} className="glass w-full max-w-md rounded-3xl border border-sky-500/20 p-7">
        <p className="font-display text-2xl font-semibold">Reset Password</p>
        <p className="mt-1 text-sm text-slate-400">Enter your work email and we will send reset instructions.</p>

        <label className="mt-6 block text-sm text-slate-300">Email</label>
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2 outline-none ring-sky-500/40 focus:ring"
          placeholder="you@tastybites.com"
        />

        <button
          type="submit"
          disabled={busy}
          className="mt-5 w-full rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 font-medium text-white transition hover:brightness-110 disabled:opacity-60"
        >
          {busy ? 'Sending...' : 'Send Reset Link'}
        </button>

        {message ? <p className="mt-4 text-sm text-sky-200">{message}</p> : null}

        <Link to="/login" className="mt-5 inline-block text-sm text-sky-300 hover:text-sky-100">
          Back to login
        </Link>
      </form>
    </section>
  )
}
