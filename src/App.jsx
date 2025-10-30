import React from 'react'
import { useEffect, useState } from 'react'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Todos from './pages/Todos'
import { api } from './api'

export default function App() {
  const [view, setView] = useState('loading') // 'loading' | 'login' | 'signup' | 'todos'

  useEffect(() => {
    // On load, check if user is already logged in
    api('/auth/me').then(
      () => setView('todos'),
      () => setView('login')
    )
  }, [])

  if (view === 'loading') return <p className="loading">Loading…</p>

  if (view === 'login') {
    return <Login onLoggedIn={() => setView('todos')} goSignup={() => setView('signup')} />
  }

  if (view === 'signup') {
    return <Signup onSignedUp={() => setView('todos')} goLogin={() => setView('login')} />
  }

  return <Todos onLogout={() => setView('login')} />
}


