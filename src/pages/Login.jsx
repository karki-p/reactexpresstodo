import React from 'react'
import { useState } from 'react'
import { api } from '../api'

export default function Login({ onLoggedIn, goSignup }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      await api('/auth/login', { method: 'POST', body: { email, password } })
      onLoggedIn()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="container">
      <h2>Login</h2>
      <form onSubmit={onSubmit}>
        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit">Login</button>
      </form>
      {error && <p className="error">{error}</p>}
      <p className="link-text">
        No account? <button className="secondary" onClick={goSignup}>Sign up</button>
      </p>
    </div>
  )
}


