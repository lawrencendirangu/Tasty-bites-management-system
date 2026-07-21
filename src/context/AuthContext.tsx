import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { getRoleFromEmail } from '../lib/roles'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { AppUser } from '../types'

type LoginInput = {
  email: string
  password: string
  rememberMe: boolean
}

type AuthContextValue = {
  user: AppUser | null
  loading: boolean
  login: (input: LoginInput) => Promise<{ ok: boolean; message?: string }>
  logout: () => Promise<void>
  requestPasswordReset: (email: string) => Promise<{ ok: boolean; message: string }>
  updateProfile: (input: { name?: string; avatarUrl?: string }) => Promise<{ ok: boolean; message?: string }>
  updateEmail: (email: string) => Promise<{ ok: boolean; message?: string }>
  updatePassword: (password: string) => Promise<{ ok: boolean; message?: string }>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const USER_STORAGE_KEY = 'tb_user_session'

function saveDemoUser(user: AppUser, rememberMe: boolean) {
  const target = rememberMe ? localStorage : sessionStorage
  target.setItem(USER_STORAGE_KEY, JSON.stringify(user))
}

function clearDemoUser() {
  localStorage.removeItem(USER_STORAGE_KEY)
  sessionStorage.removeItem(USER_STORAGE_KEY)
}

function getStoredDemoUser(): AppUser | null {
  const stored = localStorage.getItem(USER_STORAGE_KEY) ?? sessionStorage.getItem(USER_STORAGE_KEY)
  if (!stored) return null

  try {
    return JSON.parse(stored) as AppUser
  } catch {
    return null
  }
}

function buildDemoUser(email: string): AppUser {
  return {
    id: crypto.randomUUID(),
    email,
    name: email.split('@')[0].replace('.', ' '),
    role: getRoleFromEmail(email),
  }
}

function updateStoredDemoUser(nextUser: AppUser) {
  const existingLocal = localStorage.getItem(USER_STORAGE_KEY)
  const existingSession = sessionStorage.getItem(USER_STORAGE_KEY)

  if (existingLocal) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser))
  }

  if (existingSession) {
    sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser))
  }
}

async function resolveLiveUser(userId: string, email: string): Promise<AppUser> {
  const { data: profile } = await supabase!
    .from('profiles')
    .select('name, role, email, avatar_url')
    .eq('id', userId)
    .maybeSingle()

  return {
    id: userId,
    email: profile?.email ?? email,
    name:
      profile?.name ??
      email.split('@')[0].replace('.', ' ') ??
      'Team Member',
    role: (profile?.role as AppUser['role'] | undefined) ?? 'administrator',
    avatarUrl: profile?.avatar_url ?? undefined,
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    async function hydrate() {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.auth.getSession()
        const sessionUser = data.session?.user
        if (sessionUser && mounted) {
          const resolvedUser = await resolveLiveUser(
            sessionUser.id,
            sessionUser.email ?? 'unknown@tastybites.com',
          )
          if (mounted) setUser(resolvedUser)
        }
      } else {
        const stored = getStoredDemoUser()
        if (stored && mounted) setUser(stored)
      }
      if (mounted) setLoading(false)
    }

    void hydrate()

    return () => {
      mounted = false
    }
  }, [])

  const login = useCallback(async ({ email, password, rememberMe }: LoginInput) => {
    if (!email || !password) {
      return { ok: false, message: 'Email and password are required.' }
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error || !data.user) {
        return { ok: false, message: error?.message ?? 'Unable to sign in.' }
      }

      const signedInUser = await resolveLiveUser(data.user.id, data.user.email ?? email)

      setUser(signedInUser)
      return { ok: true }
    }

    const demoUser = buildDemoUser(email)
    saveDemoUser(demoUser, rememberMe)
    setUser(demoUser)

    return {
      ok: true,
      message:
        'Demo mode: any non-empty password works. Configure Supabase env keys for live auth.',
    }
  }, [])

  const logout = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut()
    }
    clearDemoUser()
    setUser(null)
  }, [])

  const requestPasswordReset = useCallback(async (email: string) => {
    if (!email) {
      return { ok: false, message: 'Please provide an email address.' }
    }

    if (isSupabaseConfigured && supabase) {
      const redirectTo = `${window.location.origin}/login`
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo })
      if (error) {
        return { ok: false, message: error.message }
      }
      return { ok: true, message: 'Password reset link sent. Please check your inbox.' }
    }

    return {
      ok: true,
      message: 'Demo mode: password reset simulated successfully.',
    }
  }, [])

  const updateProfile = useCallback(async ({ name, avatarUrl }: { name?: string; avatarUrl?: string }) => {
    if (!user) return { ok: false, message: 'You must be signed in.' }

    const nextUser: AppUser = {
      ...user,
      name: name ?? user.name,
      avatarUrl: avatarUrl ?? user.avatarUrl,
    }

    if (isSupabaseConfigured && supabase) {
      const updates: Record<string, string> = {}
      if (name) updates.full_name = name
      if (avatarUrl) updates.avatar_url = avatarUrl

      if (Object.keys(updates).length > 0) {
        const { error } = await supabase.auth.updateUser({ data: updates })
        if (error) return { ok: false, message: error.message }

        await supabase.from('profiles').upsert(
          {
            id: user.id,
            email: user.email,
            name: nextUser.name,
            role: user.role,
            avatar_url: nextUser.avatarUrl ?? null,
          },
          { onConflict: 'id' },
        )
      }
    } else {
      updateStoredDemoUser(nextUser)
    }

    setUser(nextUser)
    return { ok: true, message: 'Profile updated successfully.' }
  }, [user])

  const updateEmail = useCallback(async (email: string) => {
    if (!user) return { ok: false, message: 'You must be signed in.' }
    if (!email) return { ok: false, message: 'Email is required.' }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.updateUser({ email })
      if (error) return { ok: false, message: error.message }

      await supabase.from('profiles').upsert(
        {
          id: user.id,
          email,
          name: user.name,
          role: user.role,
          avatar_url: user.avatarUrl ?? null,
        },
        { onConflict: 'id' },
      )
    } else {
      const nextUser = { ...user, email }
      updateStoredDemoUser(nextUser)
      setUser(nextUser)
      return { ok: true, message: 'Email updated successfully.' }
    }

    setUser({ ...user, email })
    return { ok: true, message: 'Email change requested. Check your inbox if Supabase confirmation is enabled.' }
  }, [user])

  const updatePassword = useCallback(async (password: string) => {
    if (!user) return { ok: false, message: 'You must be signed in.' }
    if (!password || password.length < 6) {
      return { ok: false, message: 'Password must be at least 6 characters.' }
    }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) return { ok: false, message: error.message }
    }

    return { ok: true, message: 'Password updated successfully.' }
  }, [user])

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      logout,
      requestPasswordReset,
      updateProfile,
      updateEmail,
      updatePassword,
    }),
    [user, loading, login, logout, requestPasswordReset, updateProfile, updateEmail, updatePassword],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}
