import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { DOCS_URL, PAY_URL } from '../lib/seo'
import { Avatar } from './Avatar'
import { Button } from './Button'
import { Wordmark } from './Wordmark'

const GITHUB = 'https://github.com/m2moryne/Oryne'

function GitHubMark() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}

const link = 'hidden px-1 py-2 text-sm text-charcoal/70 transition-colors hover:text-charcoal md:block'

function Account() {
  const auth = useAuth()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (event: PointerEvent) => !root.current?.contains(event.target as Node) && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  if (!auth.me) {
    return (
      <Button variant="accent" size="sm" onClick={auth.openSignIn}>
        Sign in
      </Button>
    )
  }
  return (
    <div ref={root} className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open} aria-label={`Account: ${auth.me.name}`} className="flex items-center gap-2">
        <Avatar name={auth.me.name} src={auth.me.avatar} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full mt-3 w-56 border border-charcoal/15 bg-white p-2 shadow-[0_16px_40px_-16px_rgba(32,32,32,0.35)]">
          <p className="px-3 py-2 text-sm font-medium">{auth.me.name}</p>
          <a role="menuitem" href={`${PAY_URL}/app`} className="block px-3 py-2 text-sm hover:bg-charcoal/[0.05]">
            Oryne dashboard
          </a>
          <button role="menuitem" type="button" onClick={() => { auth.signOut(); setOpen(false) }} className="block w-full px-3 py-2 text-left text-sm hover:bg-charcoal/[0.05]">
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}

/** A flat bar like the rest of Oryne: community on the left, the way to the docs and the product on the right. */
export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-charcoal/12 bg-white text-charcoal">
      <div className="mx-auto flex h-[4.5rem] max-w-[90rem] items-center gap-6 px-6 md:px-10 lg:px-16">
        <Link to="/" aria-label="Oryne community, home" className="flex shrink-0 items-center gap-3 text-[0.9375rem]">
          <Wordmark />
          <span className="border-l border-charcoal/20 pl-3 text-sm text-charcoal/70">Community</span>
        </Link>
        <nav aria-label="Primary" className="ml-auto flex items-center gap-4 lg:gap-6">
          <a href={DOCS_URL} target="_blank" rel="noopener noreferrer" className={link}>
            Docs
          </a>
          <a href={PAY_URL} className={link}>
            Oryne Pay
          </a>
          <Link to="/guidelines" className={link}>
            Guidelines
          </Link>
          <a href={GITHUB} target="_blank" rel="noreferrer" aria-label="Oryne on GitHub" title="GitHub" className="flex size-10 items-center justify-center text-charcoal/70 transition-colors hover:text-charcoal">
            <GitHubMark />
          </a>
          <Account />
        </nav>
      </div>
    </header>
  )
}
