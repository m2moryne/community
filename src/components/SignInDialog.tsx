import { X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { PAY_URL } from '../lib/seo'
import { useAuth } from '../lib/auth'
import { Button } from './Button'
import { Icon } from './Icon'

const field =
  'block w-full border-b border-line bg-transparent py-3 text-base outline-none transition-colors hover:border-charcoal/60 focus:border-orange-deep'

/** The sign-in box: Google, GitHub, or a code by email. The same Oryne account as the dashboard. */
export function SignInDialog() {
  const auth = useAuth()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const first = useRef<HTMLButtonElement>(null)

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
          Join the conversation
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Reading is open to everyone. To post or reply, sign in with your Oryne account. It is the same sign-in as the dashboard,
          and it never gives us access to your wallet.
        </p>

        <div className="mt-7 grid gap-3">
          <button
            ref={first}
            type="button"
            onClick={() => auth.signInWith('google')}
            className="h-[3.25rem] rounded-full border border-charcoal/30 text-sm font-semibold transition-colors hover:border-charcoal hover:bg-charcoal hover:text-cream"
          >
            Continue with Google
          </button>
          <button
            type="button"
            onClick={() => auth.signInWith('github')}
            className="h-[3.25rem] rounded-full border border-charcoal/30 text-sm font-semibold transition-colors hover:border-charcoal hover:bg-charcoal hover:text-cream"
          >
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
              {busy ? 'Checking…' : 'Sign in'}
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
          No account yet? Signing in creates one. By joining you agree to the community{' '}
          <a href="/guidelines" className="underline underline-offset-2">
            guidelines
          </a>{' '}
          and the <a href={`${PAY_URL}/terms`} className="underline underline-offset-2">terms</a>.
        </p>
      </div>
    </div>
  )
}
