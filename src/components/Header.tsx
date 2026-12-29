import { Menu, Search, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { PAY_URL } from '../lib/seo'
import { Avatar } from './Avatar'
import { Button } from './Button'
import { Icon } from './Icon'
import { Wordmark } from './Wordmark'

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
      <>
        <Button variant="accent" size="sm" onClick={auth.openSignIn} className="!min-w-0">
          Sign up
        </Button>
        <Button variant="accent" size="sm" onClick={auth.openSignIn} className="!min-w-0 max-sm:hidden">
          Log in
        </Button>
      </>
    )
  }
  return (
    <div ref={root} className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open} aria-label={`Account: ${auth.me.name}`}>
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

/**
 * Like a forum's bar: menu and logo on the left; sign up, log in and search on the right.
 * There are no links to other sites here, only the forum.
 */
export function Header({ onMenu }: { onMenu: () => void }) {
  const [searching, setSearching] = useState(false)
  const [text, setText] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (searching) input.current?.focus()
  }, [searching])

  function search(event: FormEvent) {
    event.preventDefault()
    if (text.trim()) navigate(`/?q=${encodeURIComponent(text.trim())}`)
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-charcoal/12 bg-white text-charcoal">
      <div className="flex h-[4rem] items-center gap-3 px-4 md:px-6">
        <button type="button" onClick={onMenu} aria-label="Menu" className="flex size-10 items-center justify-center text-charcoal/70 hover:text-charcoal lg:hidden">
          <Icon icon={Menu} size={22} />
        </button>
        <Link to="/" aria-label="Oryne community, home" className="flex shrink-0 items-center gap-3 text-[0.9375rem]">
          <Wordmark />
          <span className="border-l border-charcoal/20 pl-3 text-sm text-charcoal/70">Community</span>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          {searching ? (
            <form onSubmit={search} role="search" className="flex items-center gap-1 border-b border-charcoal/40">
              <input
                ref={input}
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Search topics"
                aria-label="Search topics"
                className="w-40 bg-transparent py-1.5 text-sm outline-none sm:w-64"
              />
              <button type="button" onClick={() => setSearching(false)} aria-label="Close search" className="p-1 text-muted hover:text-charcoal">
                <Icon icon={X} size={16} />
              </button>
            </form>
          ) : (
            <button type="button" onClick={() => setSearching(true)} aria-label="Search" className="flex size-10 items-center justify-center text-charcoal/70 hover:text-charcoal">
              <Icon icon={Search} size={20} />
            </button>
          )}
          <Account />
        </div>
      </div>
    </header>
  )
}
