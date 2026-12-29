import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { API_URL, api } from './api'

/**
 * Sign-in is the Oryne account: Google, GitHub or an email code, handled by the Oryne API. After Google or
 * GitHub the API sends the browser back here with the session in the URL fragment (#session=…), which is
 * read once and removed. The session lives in this browser only.
 */

const KEY = 'oryne.community.session'

type Session = { token: string; expiresAt: number }
export type Me = { name: string; avatar: string | null; moderator: boolean }

type Auth = {
  /** Resolved once the stored session, if any, has been checked. */
  ready: boolean
  me: Me | null
  token: string | null
  /** A message from a sign-in that didn't work out. */
  error: string | null
  clearError: () => void
  dialog: boolean
  openSignIn: () => void
  closeSignIn: () => void
  signInWith: (provider: 'google' | 'github') => void
  emailStart: (email: string) => Promise<void>
  emailVerify: (email: string, code: string) => Promise<void>
  signOut: () => void
}

const Context = createContext<Auth | null>(null)

function stored(): Session | null {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Session | null
    return value && value.token && value.expiresAt * 1000 > Date.now() ? value : null
  } catch {
    return null
  }
}

/** Takes a session (or an error) out of the URL fragment, if the API just sent one. */
function fromFragment(): { session?: Session; error?: string } {
  if (!window.location.hash) return {}
  const params = new URLSearchParams(window.location.hash.slice(1))
  const raw = params.get('session')
  const error = params.get('error')
  if (!raw && !error) return {}
  history.replaceState(null, '', window.location.pathname + window.location.search)
  if (error) return { error }
  try {
    const decoded = JSON.parse(atob(raw!.replace(/-/g, '+').replace(/_/g, '/'))) as Session
    return decoded.token ? { session: decoded } : {}
  } catch {
    return { error: 'Sign-in didn’t finish. Try again.' }
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [me, setMe] = useState<Me | null>(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dialog, setDialog] = useState(false)

  const keep = useCallback((next: Session | null) => {
    setSession(next)
    try {
      if (next) localStorage.setItem(KEY, JSON.stringify(next))
      else localStorage.removeItem(KEY)
    } catch {
      // Storage blocked: signed in for this visit only.
    }
  }, [])

  // On load: a session from the fragment, or the one kept from last time.
  useEffect(() => {
    const arrived = fromFragment()
    if (arrived.error) setError(arrived.error)
    const next = arrived.session ?? stored()
    if (next) keep(next)
    else setReady(true)
  }, [keep])

  // Whoever the session belongs to. A session the API no longer knows is dropped.
  useEffect(() => {
    if (!session) {
      setMe(null)
      return
    }
    let cancelled = false
    api<Me>('/v1/community/me', { token: session.token })
      .then((profile) => !cancelled && setMe(profile))
      .catch((failure) => {
        if (cancelled) return
        if ((failure as { status?: number }).status === 401) keep(null)
      })
      .finally(() => !cancelled && setReady(true))
    return () => {
      cancelled = true
    }
  }, [session, keep])

  const value = useMemo<Auth>(
    () => ({
      ready,
      me,
      token: session?.token ?? null,
      error,
      clearError: () => setError(null),
      dialog,
      openSignIn: () => setDialog(true),
      closeSignIn: () => setDialog(false),
      signInWith: (provider) => {
        const back = window.location.origin + window.location.pathname + window.location.search
        window.location.href = `${API_URL}/v1/auth/oauth/${provider}/start?next=${encodeURIComponent(back)}`
      },
      emailStart: async (email) => {
        await api('/v1/auth/email/start', { body: { email } })
      },
      emailVerify: async (email, code) => {
        const next = await api<Session>('/v1/auth/email/verify', { body: { email, code } })
        keep({ token: next.token, expiresAt: next.expiresAt })
        setDialog(false)
      },
      signOut: () => keep(null),
    }),
    [ready, me, session, error, dialog, keep],
  )

  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useAuth() {
  const value = useContext(Context)
  if (!value) throw new Error('useAuth needs AuthProvider')
  return value
}
