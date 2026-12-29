import { Lock, MessageSquare, Pin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { Button } from '../components/Button'
import { Icon } from '../components/Icon'
import { Container } from '../components/Section'
import { usePageMeta } from '../hooks/usePageMeta'
import { api, type Category, type TopicSummary } from '../lib/api'
import { useAuth } from '../lib/auth'
import { cn } from '../lib/cn'
import { homeMeta } from '../lib/seo'
import { ago } from '../lib/time'

const FALLBACK: Category[] = [
  { id: 'announcements', name: 'Announcements', text: '', staffOnly: true },
  { id: 'help', name: 'Help', text: '', staffOnly: false },
  { id: 'show', name: 'Show and tell', text: '', staffOnly: false },
  { id: 'ideas', name: 'Ideas and feedback', text: '', staffOnly: false },
  { id: 'integrations', name: 'Integrations', text: '', staffOnly: false },
  { id: 'general', name: 'General', text: '', staffOnly: false },
]

/** The front page: categories and the latest topics. Reading needs no account. */
export default function Home() {
  const { category } = useParams()
  const auth = useAuth()
  const [categories, setCategories] = useState<Category[]>(FALLBACK)
  const [topics, setTopics] = useState<TopicSummary[] | null>(null)
  const [page, setPage] = useState(1)
  const [more, setMore] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const active = categories.find((entry) => entry.id === category)

  usePageMeta(
    active
      ? { title: `${active.name} | Oryne community`, description: active.text || homeMeta.description, path: `/c/${active.id}` }
      : homeMeta,
  )

  useEffect(() => {
    api<{ categories: Category[] }>('/v1/community/categories').then((data) => setCategories(data.categories)).catch(() => undefined)
  }, [])

  useEffect(() => {
    setTopics(null)
    setPage(1)
    setProblem(null)
    api<{ topics: TopicSummary[]; hasMore: boolean }>(`/v1/community/topics${category ? `?category=${category}` : ''}`)
      .then((data) => {
        setTopics(data.topics)
        setMore(data.hasMore)
      })
      .catch((failure) => setProblem((failure as Error).message))
  }, [category])

  async function loadMore() {
    const next = page + 1
    const data = await api<{ topics: TopicSummary[]; hasMore: boolean }>(
      `/v1/community/topics?page=${next}${category ? `&category=${category}` : ''}`,
    )
    setTopics((current) => [...(current ?? []), ...data.topics])
    setMore(data.hasMore)
    setPage(next)
  }

  const nameOf = (id: string) => categories.find((entry) => entry.id === id)?.name ?? id

  return (
    <div className="tone-white pt-(--nav-h)">
      <Container className="pb-24 pt-12 md:pt-16">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="type-statement max-w-[16ch]">{active ? active.name : 'Builders of agents that pay.'}</h1>
            <p className="type-lede mt-5 max-w-xl text-muted">
              {active?.text || 'Ask questions, show what you built and shape what comes next. Everyone can read; sign in with your Oryne account to post.'}
            </p>
          </div>
          {auth.me ? (
            <Button to={`/new${category ? `?category=${category}` : ''}`} variant="accent">
              New topic
            </Button>
          ) : (
            <Button onClick={auth.openSignIn} variant="accent">
              Sign in to post
            </Button>
          )}
        </div>

        <nav aria-label="Categories" className="mt-10 flex flex-wrap gap-2">
          {[{ id: '', name: 'All topics' }, ...categories].map((entry) => (
            <Link
              key={entry.id || 'all'}
              to={entry.id ? `/c/${entry.id}` : '/'}
              aria-current={(category ?? '') === entry.id ? 'page' : undefined}
              className={cn(
                'rounded-full border px-4 py-1.5 text-sm transition-colors',
                (category ?? '') === entry.id ? 'border-charcoal bg-charcoal text-cream' : 'border-charcoal/25 hover:border-charcoal',
              )}
            >
              {entry.name}
            </Link>
          ))}
        </nav>

        <div className="mt-8 border-t border-line">
          {problem && <p className="py-8 text-burgundy">{problem}</p>}
          {!problem && topics === null && <p className="py-8 text-muted">Loading…</p>}
          {topics?.length === 0 && (
            <div className="py-16">
              <p className="text-xl tracking-[-0.01em]">Nothing here yet.</p>
              <p className="mt-2 text-muted">Start the first conversation.</p>
            </div>
          )}
          <ul className="divide-y divide-line">
            {topics?.map((topic) => (
              <li key={topic.id}>
                <Link to={`/t/${topic.id}`} className="group grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1 py-5 transition-colors hover:bg-charcoal/[0.03] md:px-3">
                  <Avatar name={topic.author.name} src={topic.author.avatar} />
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-lg tracking-[-0.01em]">
                      {topic.pinned && <Icon icon={Pin} size={14} className="shrink-0 text-muted" />}
                      {topic.locked && <Icon icon={Lock} size={14} className="shrink-0 text-muted" />}
                      <span className="truncate font-medium group-hover:underline group-hover:underline-offset-4">{topic.title}</span>
                    </p>
                    <p className="mt-0.5 truncate text-sm text-muted">
                      {topic.author.name}
                      {topic.author.staff && <span className="ml-2 border border-charcoal/30 px-1.5 text-[0.6875rem] uppercase tracking-[0.12em]">Oryne team</span>}
                      <span className="mx-2">·</span>
                      {nameOf(topic.category)}
                      <span className="mx-2">·</span>
                      {ago(topic.lastActivity)}
                    </p>
                  </div>
                  <span className="flex items-center gap-1.5 text-sm text-muted">
                    <Icon icon={MessageSquare} size={15} />
                    {topic.replies}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {more && (
            <div className="pt-8">
              <Button variant="outline" onClick={() => void loadMore()}>
                Load more
              </Button>
            </div>
          )}
        </div>
      </Container>
    </div>
  )
}
