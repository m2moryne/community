import { useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Header } from './components/Header'
import { ScrollManager } from './components/ScrollManager'
import { SignInDialog } from './components/SignInDialog'
import { Sidebar } from './components/Sidebar'
import { AuthProvider, useAuth } from './lib/auth'
import { CategoriesProvider } from './lib/categories'
import Categories from './pages/Categories'
import Guidelines from './pages/Guidelines'
import Home from './pages/Home'
import NewTopic from './pages/NewTopic'
import TopicPage from './pages/Topic'

function Notice() {
  const { error, clearError } = useAuth()
  if (!error) return null
  return (
    <div role="alert" className="fixed inset-x-0 top-[4rem] z-40 flex items-center justify-between gap-4 bg-burgundy px-6 py-3 text-sm text-white">
      <span>{error}</span>
      <button type="button" onClick={clearError} className="underline underline-offset-4">
        Dismiss
      </button>
    </div>
  )
}

/** A forum: the sidebar of categories on the left, the page beside it. On a phone the sidebar slides over the page. */
export default function App() {
  const [menu, setMenu] = useState(false)
  return (
    <AuthProvider>
      <CategoriesProvider>
        <ScrollManager />
        <a href="#main" className="type-label sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:bg-charcoal focus:px-5 focus:py-3 focus:text-cream">
          Skip to content
        </a>
        <Header onMenu={() => setMenu(!menu)} />
        <Notice />
        <div className="tone-white min-h-svh pt-[4rem]">
          <div className="mx-auto flex max-w-[84rem] gap-8 px-4 md:px-6">
            <aside className="sticky top-[4rem] hidden h-[calc(100svh-4rem)] w-56 shrink-0 overflow-y-auto py-6 lg:block">
              <Sidebar />
            </aside>
            {menu && (
              <div className="fixed inset-0 top-[4rem] z-40 lg:hidden">
                <div aria-hidden="true" onClick={() => setMenu(false)} className="absolute inset-0 bg-charcoal/30" />
                <div className="tone-white relative h-full w-72 overflow-y-auto border-r border-line bg-white p-4">
                  <Sidebar onNavigate={() => setMenu(false)} />
                </div>
              </div>
            )}
            <main id="main" tabIndex={-1} className="min-w-0 flex-1 py-8 pb-24 outline-none">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/c/:category" element={<Home />} />
                <Route path="/categories" element={<Categories />} />
                <Route path="/t/:id" element={<TopicPage />} />
                <Route path="/new" element={<NewTopic />} />
                <Route path="/guidelines" element={<Guidelines />} />
                <Route path="*" element={<Home />} />
              </Routes>
            </main>
          </div>
        </div>
        <SignInDialog />
      </CategoriesProvider>
    </AuthProvider>
  )
}
