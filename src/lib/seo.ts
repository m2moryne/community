/** The community lives on its own subdomain; the product and the docs are linked from it. */
export const SITE_URL = 'https://community.oryne.org'
export const PAY_URL = 'https://pay.oryne.org'
export const DOCS_URL = 'https://docs.oryne.org'

export type PageMeta = {
  title: string
  description: string
  /** Canonical path. */
  path?: string
  /** Keep out of search results. */
  noindex?: boolean
}

export const homeMeta: PageMeta = {
  path: '/',
  title: 'Oryne community: builders of agents that pay',
  description: 'Ask questions, share what you build and shape Oryne with other developers. Read without an account; sign in with your Oryne account to post.',
}
