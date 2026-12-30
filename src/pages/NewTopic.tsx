import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '../components/Button'
import { usePageMeta } from '../hooks/usePageMeta'
import { api } from '../lib/api'
import { useCategories } from '../lib/categories'
import { useAuth } from '../lib/auth'

const field = 'mt-2 block w-full border border-line bg-transparent p-3.5 text-base outline-none transition-colors hover:border-charcoal/60 focus:border-orange-deep'

/** Start a topic. Needs an account; without one it asks you to sign in. */
export default function NewTopic() {
  usePageMeta({ title: 'New topic | Oryne community', description: 'Start a conversation.', path: '/new', noindex: true })
  const auth = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const categories = useCategories()
  const [category, setCategory] = useState(params.get('category') ?? 'help')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  // Bounties only.
  const [reward, setReward] = useState('')
  const [winners, setWinners] = useState('2')
  const [closes, setCloses] = useState('')
  const [rules, setRules] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  if (auth.ready && !auth.me) {
    return (
      <div>
        <div className="py-8">
          <h1 className="type-statement max-w-[16ch]">Log in to start a topic.</h1>
          <p className="type-lede mt-6 max-w-lg text-muted">Anyone can read. To post, log in with your Oryne account.</p>
          <div className="mt-8">
            <Button variant="accent" onClick={() => auth.openSignIn()}>
              Log in
            </Button>
          </div>
        </div>
      </div>
    )
  }
  if (!auth.ready) return null

  const bounty = category === 'bounties'
  // The chosen day counts in full, on the clock of whoever posts it.
  const closesAt = closes ? Math.floor(new Date(`${closes}T23:59:00`).getTime() / 1000) : 0
  const complete = title.trim().length >= 4 && body.trim().length >= 10 && (!bounty || (!!reward.trim() && Number(winners) >= 1 && closesAt * 1000 > Date.now() && rules.trim().length >= 10))

  const choices = categories.filter((entry) => !entry.staffOnly || auth.me?.moderator)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setProblem(null)
    try {
      const created = await api<{ id: string }>('/v1/community/topics', { body: { category, title, body, ...(bounty ? { reward, winners: Number(winners), closesAt, rules } : {}) }, token: auth.token })
      navigate(`/t/${created.id}`)
    } catch (failure) {
      setProblem((failure as Error).message)
      setBusy(false)
    }
  }

  if (categories.length && !choices.some((entry) => entry.id === category)) setCategory(choices[0]?.id ?? 'general')
  if (!auth.token) return <Navigate to="/" replace />

  return (
    <div>
      <div>
        <form onSubmit={submit} className="max-w-3xl">
          <h1 className="type-statement">{bounty ? 'New bounty' : 'New topic'}</h1>
          <div className="mt-10 space-y-6">
            <div>
              <label htmlFor="category" className="text-sm font-medium">
                Category
              </label>
              <select id="category" value={category} onChange={(event) => setCategory(event.target.value)} className={`${field} cursor-pointer`}>
                {choices.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="title" className="text-sm font-medium">
                Title
              </label>
              <input id="title" required minLength={4} maxLength={140} value={title} onChange={(event) => setTitle(event.target.value)} placeholder={bounty ? 'What should they build?' : 'What’s your question or idea?'} className={field} />
            </div>
            <div>
              <label htmlFor="body" className="text-sm font-medium">
                {bounty ? 'The task' : 'Details'}
              </label>
              <textarea id="body" required minLength={10} maxLength={8000} rows={10} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Say what you tried and what happened. Put code between ``` lines. Never paste secret keys or seed phrases." className={`${field} resize-y`} />
            </div>
            {bounty && (
              <>
                <div className="grid gap-6 sm:grid-cols-3">
                  <div>
                    <label htmlFor="reward" className="text-sm font-medium">
                      Reward for each winner
                    </label>
                    <input id="reward" required maxLength={40} value={reward} onChange={(event) => setReward(event.target.value)} placeholder="KSh 300" className={field} />
                  </div>
                  <div>
                    <label htmlFor="winners" className="text-sm font-medium">
                      Winners
                    </label>
                    <input id="winners" type="number" required min={1} max={100} step={1} value={winners} onChange={(event) => setWinners(event.target.value)} className={field} />
                  </div>
                  <div>
                    <label htmlFor="closes" className="text-sm font-medium">
                      Last day to enter
                    </label>
                    <input id="closes" type="date" required value={closes} onChange={(event) => setCloses(event.target.value)} className={field} />
                  </div>
                </div>
                <div>
                  <label htmlFor="rules" className="text-sm font-medium">
                    Rules for this bounty
                  </label>
                  <textarea id="rules" required minLength={10} maxLength={5000} rows={8} value={rules} onChange={(event) => setRules(event.target.value)} placeholder="What an entry must have, and how it is judged. Folded away on the page. The rules for every bounty are added for you." className={`${field} resize-y`} />
                </div>
              </>
            )}
          </div>
          <div className="mt-8 flex items-center gap-4">
            <Button type="submit" variant="accent" disabled={busy || !complete}>
              {busy ? 'Posting…' : bounty ? 'Post bounty' : 'Post topic'}
            </Button>
            <Button variant="outline" to="/">
              Cancel
            </Button>
          </div>
          {problem && <p role="alert" className="mt-4 text-sm text-burgundy">{problem}</p>}
        </form>
      </div>
    </div>
  )
}
