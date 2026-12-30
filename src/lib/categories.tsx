import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { api, type Category } from './api'

/** What the API returns, so the sidebar and the list can draw categories before it answers. */
const FALLBACK: Category[] = [
  { id: 'announcements', name: 'Announcements', text: 'News from the Oryne team', staffOnly: true, color: '#fc771f' },
  { id: 'bounties', name: 'Bounties', text: 'Small paid challenges. The team posts them, you reply with your entry', staffOnly: true, color: '#0576fe' },
  { id: 'help', name: 'Help', text: 'Stuck? Ask here', staffOnly: false, color: '#43305a' },
  { id: 'show', name: 'Show and tell', text: 'What you built with Oryne', staffOnly: false, color: '#1f7a4d' },
  { id: 'ideas', name: 'Ideas and feedback', text: 'What should we build or change?', staffOnly: false, color: '#b8aea1' },
  { id: 'integrations', name: 'Integrations', text: 'SDKs, MCP, frameworks and the languages you use', staffOnly: false, color: '#0f1b30' },
  { id: 'general', name: 'General', text: 'Anything else about agents that pay', staffOnly: false, color: '#6e1f2a' },
]

const Context = createContext<Category[]>(FALLBACK)

export function CategoriesProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>(FALLBACK)
  useEffect(() => {
    api<{ categories: Category[] }>('/v1/community/categories')
      .then((data) => setCategories(data.categories))
      .catch(() => undefined)
  }, [])
  return <Context.Provider value={categories}>{children}</Context.Provider>
}

export const useCategories = () => useContext(Context)

/** A category's small coloured square and name, as in a topic's line. */
export function CategoryTag({ category }: { category?: Category }) {
  if (!category) return null
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted">
      <span aria-hidden="true" className="size-2.5 shrink-0" style={{ backgroundColor: category.color }} />
      {category.name}
    </span>
  )
}
