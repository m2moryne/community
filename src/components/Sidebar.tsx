import { Layers, MoreHorizontal, List } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useCategories } from '../lib/categories'
import { cn } from '../lib/cn'
import { Icon } from './Icon'

/** The left column: topics, more, and the categories, each with its own colour. */
export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const categories = useCategories()
  const { pathname } = useLocation()
  const [more, setMore] = useState(false)
  const row = (active: boolean) =>
    cn('flex items-center gap-3 px-3 py-2 text-[0.9375rem] transition-colors hover:bg-charcoal/[0.05]', active && 'bg-charcoal/[0.07] font-medium')

  return (
    <nav aria-label="Community" className="text-charcoal" onClick={onNavigate}>
      <Link to="/" className={row(pathname === '/' || pathname === '/new')}>
        <Icon icon={Layers} size={17} className="text-muted" /> Topics
      </Link>
      <button type="button" onClick={(event) => { event.stopPropagation(); setMore(!more) }} aria-expanded={more} className={cn(row(false), 'w-full text-left')}>
        <Icon icon={MoreHorizontal} size={17} className="text-muted" /> More
      </button>
      {more && (
        <Link to="/guidelines" className={cn(row(pathname === '/guidelines'), 'pl-10')}>
          Guidelines
        </Link>
      )}

      <h2 className="mt-6 px-3 pb-2 text-[0.6875rem] uppercase tracking-[0.16em] text-muted">Categories</h2>
      {categories.map((category) => (
        <Link key={category.id} to={`/c/${category.id}`} className={row(pathname === `/c/${category.id}`)}>
          <span aria-hidden="true" className="size-2.5 shrink-0" style={{ backgroundColor: category.color }} />
          <span className="truncate">{category.name}</span>
        </Link>
      ))}
      <Link to="/categories" className={cn(row(pathname === '/categories'), 'text-muted')}>
        <Icon icon={List} size={17} /> All categories
      </Link>
    </nav>
  )
}
