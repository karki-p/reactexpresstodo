import React from 'react'
import { useState } from 'react'
import { api } from '../api'

export default function Signup({ onSignedUp, goLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      await api('/auth/signup', { method: 'POST', body: { email, password } })
      onSignedUp()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="container">
      <h2>Sign up</h2>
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
        <button type="submit">Create account</button>
      </form>
      {error && <p className="error">{error}</p>}
      <p className="link-text">
        Have an account? <button className="secondary" onClick={goLogin}>Log in</button>
      </p>
    </div>
  )
}


