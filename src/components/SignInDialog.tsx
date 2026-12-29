import { X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { PAY_URL } from '../lib/seo'
import { useAuth } from '../lib/auth'
import { Button } from './Button'
import { Icon } from './Icon'

const field =
  'block w-full border-b border-line bg-transparent py-3 text-base outline-none transition-colors hover:border-charcoal/60 focus:border-orange-deep'

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.5-4.1 7-10.2 7-17.6z" />
      <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  )
}

function GitHubLogo() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}

const providerButton =
  'flex h-[3.25rem] items-center justify-center gap-3 border border-charcoal/30 text-sm font-semibold transition-colors hover:border-charcoal hover:bg-charcoal hover:text-cream'

/** The sign-in box: Google, GitHub, or a code by email. The same Oryne account as the dashboard. */
export function SignInDialog() {
  const auth = useAuth()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const first = useRef<HTMLButtonElement>(null)
  // The same box serves both: logging in, and creating an account (which signing in does anyway).
  const [signup, setSignup] = useState(false)

  useEffect(() => {
    if (!auth.dialog) return
    first.current?.focus()
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && auth.closeSignIn()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [auth])

  if (!auth.dialog) return null

  async function send(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setProblem(null)
    try {
      await auth.emailStart(email.trim())
      setSent(true)
    } catch (failure) {
      setProblem((failure as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function verify(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setProblem(null)
    try {
      await auth.emailVerify(email.trim(), code.trim())
    } catch (failure) {
      setProblem((failure as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="presentation">
      <div aria-hidden="true" onClick={auth.closeSignIn} className="absolute inset-0 bg-charcoal/40 backdrop-blur-[3px]" />
      <div role="dialog" aria-modal="true" aria-labelledby="signin-title" className="tone-white relative w-full max-w-md border border-taupe/60 p-7 shadow-2xl sm:p-9">
        <button type="button" onClick={auth.closeSignIn} aria-label="Close" className="absolute right-4 top-4 flex size-9 items-center justify-center text-muted hover:text-charcoal">
          <Icon icon={X} size={18} />
        </button>
        <h2 id="signin-title" className="text-2xl tracking-[-0.02em]">
          {signup ? 'Create your account' : 'Log in'}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {signup
            ? 'One Oryne account works across the dashboard and the community. Pick how you want to sign up.'
            : 'Reading is open to everyone. To post or reply, log in with your Oryne account.'}{' '}
          It never gives us access to your wallet.
        </p>

        <div className="mt-7 grid gap-3">
          <button
            ref={first}
            type="button"
            onClick={() => auth.signInWith('google')}
            className={providerButton}
          >
            <GoogleLogo />
            Continue with Google
          </button>
          <button
            type="button"
            onClick={() => auth.signInWith('github')}
            className={providerButton}
          >
            <GitHubLogo />
            Continue with GitHub
          </button>
        </div>

        <p className="my-6 flex items-center gap-4 text-xs text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or by email</p>

        {!sent ? (
          <form onSubmit={send} className="grid gap-4">
            <label className="sr-only" htmlFor="signin-email">
              Email
            </label>
            <input id="signin-email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} className={field} />
            <Button type="submit" variant="accent" disabled={busy || !email} className="w-full">
              {busy ? 'Sending…' : 'Email me a code'}
            </Button>
          </form>
        ) : (
          <form onSubmit={verify} className="grid gap-4">
            <p className="text-sm text-muted">We sent a code to {email}. It lasts a few minutes.</p>
            <label className="sr-only" htmlFor="signin-code">
              Code
            </label>
            <input id="signin-code" inputMode="numeric" autoComplete="one-time-code" required placeholder="6-digit code" value={code} onChange={(event) => setCode(event.target.value)} className={field} />
            <Button type="submit" variant="accent" disabled={busy || code.length < 4} className="w-full">
              {busy ? 'Checking…' : signup ? 'Create account' : 'Log in'}
            </Button>
            <button type="button" onClick={() => { setSent(false); setCode('') }} className="text-left text-sm underline underline-offset-4">
              Use a different email
            </button>
          </form>
        )}

        {problem && (
          <p role="alert" className="mt-4 text-sm text-burgundy">
            {problem}
          </p>
        )}
        <p className="mt-6 text-xs leading-relaxed text-muted">
          {signup ? 'Already have an account?' : 'New here?'}{' '}
          <button type="button" onClick={() => setSignup(!signup)} className="font-medium text-charcoal underline underline-offset-2">
            {signup ? 'Log in' : 'Sign up'}
          </button>
          . By joining you agree to the community{' '}
          <a href="/guidelines" className="underline underline-offset-2">
            guidelines
          </a>{' '}
          and the <a href={`${PAY_URL}/terms`} className="underline underline-offset-2">terms</a>.
        </p>
      </div>
    </div>
  )
}
