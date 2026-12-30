import { Flag, Lock, Pin, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { Body } from '../components/Body'
import { BountyPanel, ENTRY_FORM, isClosed } from '../components/Bounty'
import { Button } from '../components/Button'
import { Icon } from '../components/Icon'
import { Loader } from '../components/Loader'
import { TeamBadge } from '../components/TeamBadge'
import { usePageMeta } from '../hooks/usePageMeta'
import { api, type Reply, type Topic } from '../lib/api'
import { CategoryTag, useCategories } from '../lib/categories'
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
  const categories = useCategories()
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
    // Count the visit once per browser tab.
    try {
      if (!sessionStorage.getItem(`viewed:${id}`)) {
        sessionStorage.setItem(`viewed:${id}`, '1')
        void api(`/v1/community/topics/${id}/view`, { method: 'POST', body: {} }).catch(() => undefined)
      }
    } catch {
      // Storage blocked: the view just isn't counted.
    }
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
    return problem ? <p className="py-10 text-muted">{problem}</p> : <Loader />
  }

  const { topic, replies } = data
  const canRemoveTopic = data.mine || auth.me?.moderator
  const own = categories.find((entry) => entry.id === topic.category)
  const bounty = topic.bounty ?? null
  const closed = bounty ? isClosed(bounty, topic.locked) : topic.locked

  const flag = (kind: 'topic' | 'reply', target: string) =>
    auth.me ? (
      <button type="button" onClick={() => setReporting({ kind, target })} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-charcoal">
        <Icon icon={Flag} size={14} /> Report
      </button>
    ) : null

  return (
    <div>
      <div>
        <div className="max-w-3xl">
          <p className="flex flex-wrap items-center gap-x-3 text-sm">
            <Link to={`/c/${topic.category}`} className="hover:underline hover:underline-offset-4">
              <CategoryTag category={own} />
            </Link>
            <span className="text-muted">{topic.views} {topic.views === 1 ? 'view' : 'views'}</span>
          </p>
          <h1 className="mt-3 flex items-start gap-3 text-3xl tracking-[-0.03em] md:text-4xl">
            {topic.pinned && <Icon icon={Pin} size={20} className="mt-2.5 shrink-0 text-muted" />}
            {topic.locked && <Icon icon={Lock} size={20} className="mt-2.5 shrink-0 text-muted" />}
            {topic.title}
          </h1>

          {bounty && <BountyPanel bounty={bounty} locked={topic.locked} />}

          <article className={bounty ? 'mt-8' : 'mt-8 border-t border-line pt-6'}>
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
            {closed && !auth.me?.moderator ? (
              <p className="border border-line p-5 text-muted">{bounty ? 'This bounty has closed. No more entries.' : 'This topic is closed to new replies.'}</p>
            ) : auth.me ? (
              <form onSubmit={send}>
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor="reply" className="text-sm font-medium">
                    {bounty ? 'Your entry, or a question' : 'Your reply'}
                  </label>
                  {bounty && !reply && (
                    <button type="button" onClick={() => setReply(ENTRY_FORM)} className="text-sm underline underline-offset-4">
                      Use the entry form
                    </button>
                  )}
                </div>
                <textarea id="reply" required rows={bounty ? 10 : 5} maxLength={5000} value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Be specific. Use ``` around code." className={`${area} mt-3`} />
                <div className="mt-3 flex items-center gap-4">
                  <Button type="submit" variant="accent" disabled={busy || !reply.trim() || (!!bounty && reply.trim() === ENTRY_FORM.trim())}>
                    {busy ? 'Posting…' : 'Post reply'}
                  </Button>
                  {problem && <p role="alert" className="text-sm text-burgundy">{problem}</p>}
                </div>
              </form>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-4 border border-line p-6">
                <p className="max-w-md">
                  <span className="block font-medium">{bounty ? 'Want to enter?' : 'Want to reply?'}</span>
                  <span className="text-sm text-muted">Log in with your Oryne account. Reading stays open to everyone.</span>
                </p>
                <Button variant="accent" onClick={auth.openSignIn}>
                  {bounty ? 'Log in to enter' : 'Log in to reply'}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Byline({ person, at }: { person: Topic['author']; at: number }) {
  return (
    <p className="flex items-center gap-3">
      <Avatar name={person.name} src={person.avatar} />
      <span className="text-sm">
        <span className="font-medium">{person.name}</span>
        {person.staff && <TeamBadge className="ml-1.5" />}
        <span className="ml-3 text-muted">{ago(at)}</span>
      </span>
    </p>
  )
}
