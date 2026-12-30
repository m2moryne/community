/** The community lives in the Oryne API (testnet). Reading needs no account; posting needs a session. */
export const API_URL =
  (import.meta.env.VITE_ORYNE_API_URL as string | undefined) ??
  (import.meta.env.PROD ? 'https://testnet-apiv1.oryne.org' : 'http://localhost:8787')

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export async function api<T>(path: string, options: { method?: string; body?: unknown; token?: string | null } = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? (options.body === undefined ? 'GET' : 'POST'),
      headers: {
        ...(options.body === undefined ? {} : { 'content-type': 'application/json' }),
        ...(options.token ? { authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    })
  } catch {
    throw new ApiError('Can’t reach the Oryne API right now. Try again in a minute.', 0)
  }
  const data = (await response.json().catch(() => ({}))) as T & { error?: string }
  if (!response.ok) throw new ApiError(data.error ?? `Something went wrong (${response.status})`, response.status)
  return data
}

export type Person = { name: string; avatar: string | null; staff: boolean }
export type Category = { id: string; name: string; text: string; staffOnly: boolean; color: string; topics?: number }
/** `rules` comes with the topic itself, not in lists. */
export type Bounty = { reward: string; winners: number; closesAt: number; rules?: string }
export type TopicSummary = {
  id: string
  category: string
  title: string
  author: Person
  createdAt: number
  lastActivity: number
  replies: number
  views: number
  excerpt: string
  posters: Array<{ name: string; avatar: string | null }>
  pinned: boolean
  locked: boolean
  removed: boolean
  /** Missing on older API builds. */
  bounty?: Bounty | null
}
export type Topic = TopicSummary & { body: string }
export type Reply = { id: string; body: string; author: Person; createdAt: number; removed: boolean; mine: boolean }
