import { ChevronRight, Pin } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { BountyIntro, BountyList } from '../components/Bounty'
import { Button } from '../components/Button'
import { Icon } from '../components/Icon'
import { Loader } from '../components/Loader'
import { TeamBadge } from '../components/TeamBadge'
import { usePageMeta } from '../hooks/usePageMeta'
import { api, type TopicSummary } from '../lib/api'
import { useAuth } from '../lib/auth'
import { CategoryTag, useCategories } from '../lib/categories'
import { cn } from '../lib/cn'
import { homeMeta } from '../lib/seo'
import { agoShort } from '../lib/time'

/** 1,234 shows as 1.2k, as in a busy forum's table. */
const short = (value: number) => (value >= 10000 ? `${Math.round(value / 1000)}k` : value >= 1000 ? `${(value / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(value))

/** The front page is the forum itself: the latest topics, with Latest, Hot and Categories on top. */
export default function Home() {
  const { category } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const auth = useAuth()
  const categories = useCategories()
  const active = categories.find((entry) => entry.id === category)
  const sort = params.get('sort') === 'hot' ? 'hot' : 'latest'
  const query = params.get('q')?.trim() ?? ''
  const [topics, setTopics] = useState<TopicSummary[] | null>(null)
  const [page, setPage] = useState(1)
  const [more, setMore] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [picker, setPicker] = useState(false)
  const pickerRoot = useRef<HTMLDivElement>(null)

  usePageMeta(
    active
      ? { title: `${active.name} | Oryne community`, description: active.text, path: `/c/${active.id}` }
      : homeMeta,
  )

  useEffect(() => {
    if (!picker) return
    const onDown = (event: PointerEvent) => !pickerRoot.current?.contains(event.target as Node) && setPicker(false)
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [picker])

  const url = (pageNumber: number) =>
    `/v1/community/topics?page=${pageNumber}&sort=${sort}${category ? `&category=${category}` : ''}${query ? `&q=${encodeURIComponent(query)}` : ''}`

  useEffect(() => {
    setTopics(null)
    setPage(1)
    setProblem(null)
    api<{ topics: TopicSummary[]; hasMore: boolean }>(url(1))
      .then((data) => {
        setTopics(data.topics)
        setMore(data.hasMore)
      })
      .catch((failure) => setProblem((failure as Error).message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, sort, query])

  async function loadMore() {
    const next = page + 1
    const data = await api<{ topics: TopicSummary[]; hasMore: boolean }>(url(next))
    setTopics((current) => [...(current ?? []), ...data.topics])
    setMore(data.hasMore)
    setPage(next)
  }

  const bounties = category === 'bounties'
  // Only the team starts topics in some categories, so others don't get a button that can't work.
  const canStart = !active?.staffOnly || !!auth.me?.moderator

  const base = category ? `/c/${category}` : '/'
  const tab = (to: string, label: string, current: boolean) => (
    <Link
      to={to}
      aria-current={current ? 'page' : undefined}
      className={cn('border-b-2 px-1 pb-2.5 pt-1.5 text-[0.9375rem] transition-colors', current ? 'border-orange font-medium' : 'border-transparent text-charcoal/70 hover:text-charcoal')}
    >
      {label}
    </Link>
  )

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line pb-0">
        <div ref={pickerRoot} className="relative mb-2.5">
          <button
            type="button"
            onClick={() => setPicker(!picker)}
            aria-haspopup="menu"
            aria-expanded={picker}
            className="flex items-center gap-2 border border-charcoal/25 px-3 py-1.5 text-[0.9375rem] hover:border-charcoal"
          >
            {active ? (
              <>
                <span aria-hidden="true" className="size-2.5" style={{ backgroundColor: active.color }} />
                {active.name}
              </>
            ) : (
              'All categories'
            )}
            <Icon icon={ChevronRight} size={15} className={cn('transition-transform', picker && 'rotate-90')} />
          </button>
          {picker && (
            <div role="menu" className="absolute left-0 top-full z-30 mt-1 w-64 border border-charcoal/15 bg-white p-1 shadow-[0_16px_40px_-16px_rgba(32,32,32,0.35)]">
              <Link role="menuitem" to="/" onClick={() => setPicker(false)} className="block px-3 py-2 text-sm hover:bg-charcoal/[0.05]">
                All categories
              </Link>
              {categories.map((entry) => (
                <Link key={entry.id} role="menuitem" to={`/c/${entry.id}`} onClick={() => setPicker(false)} className="flex items-center gap-2.5 px-3 py-2 text-sm hover:bg-charcoal/[0.05]">
                  <span aria-hidden="true" className="size-2.5" style={{ backgroundColor: entry.color }} />
                  {entry.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        <nav aria-label="Sort" className="flex items-end gap-5">
          {tab(base, 'Latest', sort === 'latest' && !query)}
          {tab(`${base}?sort=hot`, 'Hot', sort === 'hot' && !query)}
          {tab('/categories', 'Categories', false)}
        </nav>

        {canStart && (
          <div className="mb-2.5 ml-auto">
            <Button
              variant="accent"
              size="sm"
              onClick={() => (auth.me ? navigate(`/new${category ? `?category=${category}` : ''}`) : auth.openSignIn())}
            >
              {bounties ? 'New bounty' : 'New topic'}
            </Button>
          </div>
        )}
      </div>

      {query && (
        <p className="mt-6 text-sm text-muted">
          Results for “{query}”.{' '}
          <Link to="/" className="underline underline-offset-4">
            Clear
          </Link>
        </p>
      )}

      {bounties && <BountyIntro />}

      <div className={cn('mt-4 hidden grid-cols-[minmax(0,1fr)_auto_4.5rem_4.5rem_4.5rem] items-end gap-x-4 px-2 pb-2 text-sm text-muted', !bounties && 'md:grid')}>
        <span>Topic</span>
        <span className="w-32" />
        <span className="text-center">Replies</span>
        <span className="text-center">Views</span>
        <span className="text-center">Activity</span>
      </div>

      <div className="border-t border-line">
        {problem && <p className="py-8 text-burgundy">{problem}</p>}
        {!problem && topics === null && <Loader />}
        {topics?.length === 0 && (
          <div className="py-16">
            <p className="text-xl tracking-[-0.01em]">{query ? 'Nothing matches that.' : 'Nothing here yet.'}</p>
            {!query && <p className="mt-2 text-muted">{canStart ? 'Start the first conversation.' : 'The team posts here. Check back soon.'}</p>}
          </div>
        )}
        {bounties && !!topics?.length && <BountyList topics={topics} />}
        <ul className="divide-y divide-line">
          {!bounties && topics?.map((topic) => {
            const own = categories.find((entry) => entry.id === topic.category)
            return (
              <li key={topic.id}>
                <Link
                  to={`/t/${topic.id}`}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-2 py-4 transition-colors hover:bg-charcoal/[0.03] md:grid-cols-[minmax(0,1fr)_auto_4.5rem_4.5rem_4.5rem]"
                >
                  <div className="min-w-0">
                    <p className="flex items-start gap-2 text-[1.0625rem] leading-snug">
                      {topic.pinned && <Icon icon={Pin} size={14} className="mt-1.5 shrink-0 text-muted" />}
                      <span className={cn(topic.pinned && 'font-medium')}>{topic.title}</span>
                    </p>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <CategoryTag category={own} />
                      {topic.bounty && <span className="text-sm font-medium">{topic.bounty.reward}</span>}
                      {topic.author.staff && <TeamBadge />}
                    </p>
                    {topic.pinned && topic.excerpt && (
                      <p className="mt-2 line-clamp-3 text-[0.9375rem] leading-relaxed text-muted">
                        {topic.excerpt}… <span className="text-charcoal/80">read more</span>
                      </p>
                    )}
                  </div>
                  <span className="hidden w-32 justify-end -space-x-2 md:flex" aria-label={`${topic.posters.length} people took part`}>
                    {topic.posters.map((person, index) => (
                      <Avatar key={index} name={person.name} src={person.avatar} className="size-7 ring-2 ring-white" />
                    ))}
                  </span>
                  <span className={cn('hidden text-center text-sm font-medium md:block', topic.replies >= 25 && 'text-orange-deep')}>{short(topic.replies)}</span>
                  <span className={cn('hidden text-center text-sm text-muted md:block', topic.views >= 1000 && 'text-orange-deep')}>{short(topic.views)}</span>
                  <span className="text-center text-sm text-muted">{agoShort(topic.lastActivity)}</span>
                </Link>
              </li>
            )
          })}
        </ul>
        {more && (
          <div className="py-8">
            <Button variant="outline" onClick={() => void loadMore()}>
              Load more
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
