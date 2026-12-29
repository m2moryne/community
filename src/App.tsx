import { Route, Routes } from 'react-router-dom'
import { Header } from './components/Header'
import { ScrollManager } from './components/ScrollManager'
import { SignInDialog } from './components/SignInDialog'
import { AuthProvider, useAuth } from './lib/auth'
import Guidelines from './pages/Guidelines'
import Home from './pages/Home'
import NewTopic from './pages/NewTopic'
import TopicPage from './pages/Topic'

function Notice() {
  const { error, clearError } = useAuth()
  if (!error) return null
  return (
    <div role="alert" className="fixed inset-x-0 top-[4.5rem] z-40 flex items-center justify-between gap-4 bg-burgundy px-6 py-3 text-sm text-white md:px-10 lg:px-16">
      <span>{error}</span>
      <button type="button" onClick={clearError} className="underline underline-offset-4">
        Dismiss
      </button>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <ScrollManager />
      <a href="#main" className="type-label sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:bg-charcoal focus:px-5 focus:py-3 focus:text-cream">
        Skip to content
      </a>
      <Header />
      <Notice />
      <main id="main" tabIndex={-1} className="outline-none">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/c/:category" element={<Home />} />
          <Route path="/t/:id" element={<TopicPage />} />
          <Route path="/new" element={<NewTopic />} />
          <Route path="/guidelines" element={<Guidelines />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <SignInDialog />
    </AuthProvider>
  )
}
