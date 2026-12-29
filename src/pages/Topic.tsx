import { Flag, Lock, Pin, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { Body } from '../components/Body'
import { Button } from '../components/Button'
import { Icon } from '../components/Icon'
import { Container } from '../components/Section'
import { usePageMeta } from '../hooks/usePageMeta'
import { api, type Category, type Reply, type Topic } from '../lib/api'
import { useAuth } from '../lib/auth'
import { ago } from '../lib/time'

type Loaded = { topic: Topic; replies: Reply[]; mine: boolean }

const area = 'block w-full resize-y border border-line bg-transparent p-4 text-base outline-none transition-colors hover:border-charcoal/60 focus:border-orange-deep'

/** One topic with its replies. Replying needs an account; reading does not. */
export default function TopicPage() {
  const { id } = useParams()
  const auth = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState<Loaded | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [missing, setMissing] = useState(false)
  const [reply, setReply] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [reporting, setReporting] = useState<{ kind: 'topic' | 'reply'; target: string } | null>(null)
  const [reason, setReason] = useState('')
  const [thanks, setThanks] = useState(false)

  const load = useCallback(async () => {
    try {
      setData(await api<Loaded>(`/v1/community/topics/${id}`, { token: auth.token }))
    } catch (failure) {
      if ((failure as { status?: number }).status === 404) setMissing(true)
      else setProblem((failure as Error).message)
    }
  }, [id, auth.token])

  useEffect(() => {
    void load()
    api<{ categories: Category[] }>('/v1/community/categories').then((result) => setCategories(result.categories)).catch(() => undefined)
  }, [load])

  usePageMeta({
    title: data ? `${data.topic.title} | Oryne community` : 'Oryne community',
    description: data ? data.topic.body.replace(/\s+/g, ' ').slice(0, 155) : 'A conversation in the Oryne community.',
    path: `/t/${id}`,
  })

  if (missing) return <Navigate to="/" replace />

  async function send(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setProblem(null)
    try {
      await api(`/v1/community/topics/${id}/replies`, { body: { body: reply }, token: auth.token })
      setReply('')
      await load()
    } catch (failure) {
      setProblem((failure as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function remove(path: string, then: () => void) {
    if (!window.confirm('Remove this? It can’t be undone from here.')) return
    try {
      await api(path, { method: 'DELETE', token: auth.token })
      then()
    } catch (failure) {
      setProblem((failure as Error).message)
    }
  }

  async function toggle(action: 'pin' | 'lock', value: boolean) {
    try {
      await api(`/v1/community/topics/${id}/${action}`, { body: { value }, token: auth.token })
      await load()
    } catch (failure) {
      setProblem((failure as Error).message)
    }
  }

  async function report(event: FormEvent) {
    event.preventDefault()
    if (!reporting) return
    try {
      await api('/v1/community/report', { body: { ...reporting, reason }, token: auth.token })
      setReporting(null)
      setReason('')
      setThanks(true)
    } catch (failure) {
      setProblem((failure as Error).message)
    }
  }

  if (!data) {
    return (
      <div className="tone-white pt-(--nav-h)">
        <Container className="py-20 text-muted">{problem ?? 'Loading…'}</Container>
      </div>
    )
  }

  const { topic, replies } = data
  const canRemoveTopic = data.mine || auth.me?.moderator
  const categoryName = categories.find((entry) => entry.id === topic.category)?.name ?? topic.category

  const flag = (kind: 'topic' | 'reply', target: string) =>
    auth.me ? (
      <button type="button" onClick={() => setReporting({ kind, target })} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-charcoal">
        <Icon icon={Flag} size={14} /> Report
      </button>
    ) : null

  return (
    <div className="tone-white pt-(--nav-h)">
      <Container className="pb-24 pt-10 md:pt-14">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm text-muted">
            <Link to="/" className="underline underline-offset-4">
              Community
            </Link>
            <span className="mx-2">/</span>
            <Link to={`/c/${topic.category}`} className="underline underline-offset-4">
              {categoryName}
            </Link>
          </p>
          <h1 className="mt-5 flex items-start gap-3 text-3xl tracking-[-0.03em] md:text-4xl">
            {topic.pinned && <Icon icon={Pin} size={20} className="mt-2.5 shrink-0 text-muted" />}
            {topic.locked && <Icon icon={Lock} size={20} className="mt-2.5 shrink-0 text-muted" />}
            {topic.title}
          </h1>

          <article className="mt-8 border-t border-line pt-6">
            <Byline person={topic.author} at={topic.createdAt} />
            <div className="mt-5">
              <Body text={topic.body} />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
              {flag('topic', topic.id)}
              {canRemoveTopic && (
                <button type="button" onClick={() => void remove(`/v1/community/topics/${topic.id}`, () => navigate('/'))} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-burgundy">
                  <Icon icon={Trash2} size={14} /> Remove
                </button>
              )}
              {auth.me?.moderator && (
                <>
                  <button type="button" onClick={() => void toggle('pin', !topic.pinned)} className="text-sm text-muted hover:text-charcoal">
                    {topic.pinned ? 'Unpin' : 'Pin'}
                  </button>
                  <button type="button" onClick={() => void toggle('lock', !topic.locked)} className="text-sm text-muted hover:text-charcoal">
                    {topic.locked ? 'Reopen' : 'Close to replies'}
                  </button>
                </>
              )}
            </div>
          </article>

          <h2 className="mt-12 border-b border-line pb-3 text-sm uppercase tracking-[0.16em] text-muted">
            {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
          </h2>
          <ol className="divide-y divide-line">
            {replies.map((item) => (
              <li key={item.id} className="py-6">
                <Byline person={item.author} at={item.createdAt} />
                <div className="mt-4">{item.removed ? <p className="italic text-muted">This reply was removed.</p> : <Body text={item.body} />}</div>
                {!item.removed && (
                  <div className="mt-4 flex items-center gap-5">
                    {!item.mine && flag('reply', item.id)}
                    {(item.mine || auth.me?.moderator) && (
                      <button type="button" onClick={() => void remove(`/v1/community/replies/${item.id}`, () => void load())} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-burgundy">
                        <Icon icon={Trash2} size={14} /> Remove
                      </button>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ol>

          {reporting && (
            <form onSubmit={report} className="mt-6 border border-line p-5">
              <label htmlFor="reason" className="text-sm font-medium">
                What’s wrong with this {reporting.kind}?
              </label>
              <textarea id="reason" required minLength={3} maxLength={500} rows={3} value={reason} onChange={(event) => setReason(event.target.value)} className={`${area} mt-3`} />
              <div className="mt-3 flex gap-3">
                <Button type="submit" size="sm">
                  Send report
                </Button>
                <Button variant="outline" size="sm" onClick={() => setReporting(null)}>
                  Cancel
                </Button>
              </div>
            </form>
          )}
          {thanks && <p role="status" className="mt-6 text-sm text-muted">Thank you. A moderator will take a look.</p>}

          <div className="mt-10">
            {topic.locked && !auth.me?.moderator ? (
              <p className="border border-line p-5 text-muted">This topic is closed to new replies.</p>
            ) : auth.me ? (
              <form onSubmit={send}>
                <label htmlFor="reply" className="text-sm font-medium">
                  Your reply
                </label>
                <textarea id="reply" required rows={5} maxLength={5000} value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Be specific. Use ``` around code." className={`${area} mt-3`} />
                <div className="mt-3 flex items-center gap-4">
                  <Button type="submit" variant="accent" disabled={busy || !reply.trim()}>
                    {busy ? 'Posting…' : 'Post reply'}
                  </Button>
                  {problem && <p role="alert" className="text-sm text-burgundy">{problem}</p>}
                </div>
              </form>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-4 border border-line p-6">
                <p className="max-w-md">
                  <span className="block font-medium">Want to reply?</span>
                  <span className="text-sm text-muted">Sign in with your Oryne account. Reading stays open to everyone.</span>
                </p>
                <Button variant="accent" onClick={auth.openSignIn}>
                  Sign in to reply
                </Button>
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  )
}

function Byline({ person, at }: { person: Topic['author']; at: number }) {
  return (
    <p className="flex items-center gap-3">
      <Avatar name={person.name} src={person.avatar} />
      <span className="text-sm">
        <span className="font-medium">{person.name}</span>
        {person.staff && <span className="ml-2 border border-charcoal/30 px-1.5 text-[0.6875rem] uppercase tracking-[0.12em]">Oryne team</span>}
        <span className="ml-3 text-muted">{ago(at)}</span>
      </span>
    </p>
  )
}
