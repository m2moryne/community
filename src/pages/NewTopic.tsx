import { useEffect, useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '../components/Button'
import { Container } from '../components/Section'
import { usePageMeta } from '../hooks/usePageMeta'
import { api, type Category } from '../lib/api'
import { useAuth } from '../lib/auth'

const field = 'mt-2 block w-full border border-line bg-transparent p-3.5 text-base outline-none transition-colors hover:border-charcoal/60 focus:border-orange-deep'

/** Start a topic. Needs an account; without one it asks you to sign in. */
export default function NewTopic() {
  usePageMeta({ title: 'New topic | Oryne community', description: 'Start a conversation.', path: '/new', noindex: true })
  const auth = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [categories, setCategories] = useState<Category[]>([])
  const [category, setCategory] = useState(params.get('category') ?? 'help')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  useEffect(() => {
    api<{ categories: Category[] }>('/v1/community/categories').then((data) => setCategories(data.categories)).catch(() => undefined)
  }, [])

  if (auth.ready && !auth.me) {
    return (
      <div className="tone-white pt-(--nav-h)">
        <Container className="py-24">
          <h1 className="type-statement max-w-[16ch]">Sign in to start a topic.</h1>
          <p className="type-lede mt-6 max-w-lg text-muted">Anyone can read. To post, sign in with your Oryne account.</p>
          <div className="mt-8">
            <Button variant="accent" onClick={auth.openSignIn}>
              Sign in
            </Button>
          </div>
        </Container>
      </div>
    )
  }
  if (!auth.ready) return null

  const choices = categories.filter((entry) => !entry.staffOnly || auth.me?.moderator)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setProblem(null)
    try {
      const created = await api<{ id: string }>('/v1/community/topics', { body: { category, title, body }, token: auth.token })
      navigate(`/t/${created.id}`)
    } catch (failure) {
      setProblem((failure as Error).message)
      setBusy(false)
    }
  }

  if (categories.length && !choices.some((entry) => entry.id === category)) setCategory(choices[0]?.id ?? 'general')
  if (!auth.token) return <Navigate to="/" replace />

  return (
    <div className="tone-white pt-(--nav-h)">
      <Container className="pb-24 pt-12 md:pt-16">
        <form onSubmit={submit} className="mx-auto max-w-3xl">
          <h1 className="type-statement">New topic</h1>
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
              <input id="title" required minLength={4} maxLength={140} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What’s your question or idea?" className={field} />
            </div>
            <div>
              <label htmlFor="body" className="text-sm font-medium">
                Details
              </label>
              <textarea id="body" required minLength={10} maxLength={8000} rows={10} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Say what you tried and what happened. Put code between ``` lines. Never paste secret keys or seed phrases." className={`${field} resize-y`} />
            </div>
          </div>
          <div className="mt-8 flex items-center gap-4">
            <Button type="submit" variant="accent" disabled={busy || title.trim().length < 4 || body.trim().length < 10}>
              {busy ? 'Posting…' : 'Post topic'}
            </Button>
            <Button variant="outline" to="/">
              Cancel
            </Button>
          </div>
          {problem && <p role="alert" className="mt-4 text-sm text-burgundy">{problem}</p>}
        </form>
      </Container>
    </div>
  )
}
