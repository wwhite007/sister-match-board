import { useEffect, useState } from 'react'
import { LoaderCircle, Orbit } from 'lucide-react'
import { authApi, ApiError } from './services/api.js'
import LoginPage from './pages/LoginPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'

function App() {
  const [authState, setAuthState] = useState({ status: 'checking', user: null })
  const [theme, setTheme] = useState(() => localStorage.getItem('match-archive-theme') || 'dark')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('match-archive-theme', theme)
  }, [theme])

  useEffect(() => {
    let isActive = true

    authApi.me()
      .then(({ user }) => {
        if (isActive) setAuthState({ status: 'authenticated', user })
      })
      .catch((error) => {
        if (!isActive) return
        if (error instanceof ApiError && error.status === 401) {
          setAuthState({ status: 'anonymous', user: null })
          return
        }
        setAuthState({ status: 'anonymous', user: null })
      })

    return () => {
      isActive = false
    }
  }, [])

  const toggleTheme = () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))

  if (authState.status === 'checking') {
    return (
      <main className="auth-check-screen" aria-live="polite">
        <div className="auth-check-mark"><Orbit size={26} aria-hidden="true" /></div>
        <LoaderCircle className="spin" size={20} aria-hidden="true" />
        <p>正在验证安全会话</p>
      </main>
    )
  }

  if (authState.status !== 'authenticated') {
    return (
      <LoginPage
        theme={theme}
        onThemeChange={toggleTheme}
        onLogin={(user) => setAuthState({ status: 'authenticated', user })}
      />
    )
  }

  return (
    <DashboardPage
      user={authState.user}
      theme={theme}
      onThemeChange={toggleTheme}
      onSessionExpired={() => setAuthState({ status: 'anonymous', user: null })}
      onLogout={() => setAuthState({ status: 'anonymous', user: null })}
    />
  )
}

export default App
