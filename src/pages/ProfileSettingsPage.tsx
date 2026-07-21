import { useMemo, useState } from 'react'
import { Camera, Mail, Lock, UserPen } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export function ProfileSettingsPage() {
  const { user, updateProfile, updateEmail, updatePassword } = useAuth()
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? '')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<'profile' | 'email' | 'password' | null>(null)

  const initials = useMemo(() => {
    const source = name || user?.name || 'Administrator'
    return source
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('')
  }, [name, user?.name])

  async function handleProfileSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy('profile')
    setError('')
    setMessage('')

    const result = await updateProfile({
      name,
      avatarUrl: avatarUrl.trim() || undefined,
    })

    setBusy(null)
    if (!result.ok) {
      setError(result.message ?? 'Unable to update profile.')
      return
    }
    setMessage(result.message ?? 'Profile updated.')
  }

  async function handleEmailSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy('email')
    setError('')
    setMessage('')

    const result = await updateEmail(email)

    setBusy(null)
    if (!result.ok) {
      setError(result.message ?? 'Unable to update email.')
      return
    }
    setMessage(result.message ?? 'Email updated.')
  }

  async function handlePasswordSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy('password')
    setError('')
    setMessage('')

    const result = await updatePassword(password)

    setBusy(null)
    if (!result.ok) {
      setError(result.message ?? 'Unable to update password.')
      return
    }
    setPassword('')
    setMessage(result.message ?? 'Password updated.')
  }

  return (
    <div className="space-y-4">
      <section className="glass rounded-3xl border border-sky-500/15 p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="grid h-20 w-20 place-items-center overflow-hidden rounded-full border border-sky-400/30 bg-gradient-to-br from-sky-500/30 to-blue-600/20 text-2xl font-semibold text-sky-100">
            {avatarUrl ? (
              <img src={avatarUrl} alt={name || 'Profile'} className="h-full w-full object-cover" />
            ) : (
              initials || 'AD'
            )}
          </div>
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-100">Admin Profile</h2>
            <p className="text-sm text-slate-400">Edit your username, photo, email, and password here.</p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <form onSubmit={handleProfileSubmit} className="glass rounded-3xl border border-sky-500/15 p-5">
          <div className="flex items-center gap-2 text-sky-200">
            <UserPen size={18} />
            <h3 className="font-display text-lg font-semibold">Profile Details</h3>
          </div>
          <div className="mt-4 space-y-3">
            <label className="block text-sm text-slate-300">Username</label>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500/40"
              placeholder="Administrator name"
            />

            <label className="block text-sm text-slate-300">Profile Photo URL</label>
            <div className="flex gap-2">
              <input
                value={avatarUrl}
                onChange={(event) => setAvatarUrl(event.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500/40"
                placeholder="https://..."
              />
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-sky-500/20 bg-sky-500/10 px-3 py-2 text-sm text-sky-200 hover:bg-sky-500/20">
                <Camera size={16} />
                Upload
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (!file) return
                    setAvatarUrl(URL.createObjectURL(file))
                  }}
                />
              </label>
            </div>
          </div>
          <button
            type="submit"
            disabled={busy === 'profile'}
            className="mt-4 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 font-medium text-white disabled:opacity-60"
          >
            {busy === 'profile' ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        <div className="space-y-4">
          <form onSubmit={handleEmailSubmit} className="glass rounded-3xl border border-sky-500/15 p-5">
            <div className="flex items-center gap-2 text-sky-200">
              <Mail size={18} />
              <h3 className="font-display text-lg font-semibold">Email Address</h3>
            </div>
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              className="mt-4 w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500/40"
              placeholder="admin@tastybites.com"
            />
            <button
              type="submit"
              disabled={busy === 'email'}
              className="mt-4 rounded-xl border border-sky-500/25 bg-sky-500/10 px-4 py-2.5 font-medium text-sky-200 disabled:opacity-60"
            >
              {busy === 'email' ? 'Updating...' : 'Update Email'}
            </button>
          </form>

          <form onSubmit={handlePasswordSubmit} className="glass rounded-3xl border border-sky-500/15 p-5">
            <div className="flex items-center gap-2 text-sky-200">
              <Lock size={18} />
              <h3 className="font-display text-lg font-semibold">Password</h3>
            </div>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              className="mt-4 w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500/40"
              placeholder="New password"
            />
            <button
              type="submit"
              disabled={busy === 'password'}
              className="mt-4 rounded-xl border border-sky-500/25 bg-sky-500/10 px-4 py-2.5 font-medium text-sky-200 disabled:opacity-60"
            >
              {busy === 'password' ? 'Updating...' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>

      {error ? <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p> : null}
      {message ? <p className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{message}</p> : null}
    </div>
  )
}
