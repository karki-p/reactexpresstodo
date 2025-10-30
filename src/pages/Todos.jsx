import React from 'react'
import { useEffect, useState } from 'react'
import { api } from '../api'

export default function Todos({ onLogout }) {
  const [todos, setTodos] = useState([])
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  async function load() {
    try {
      const data = await api('/todos')
      setTodos(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function addTodo(e) {
    e.preventDefault()
    if (!text.trim()) return
    await api('/todos', { method: 'POST', body: { text } })
    setText('')
    load()
  }

  async function toggle(id) {
    await api(`/todos/${id}/toggle`, { method: 'PATCH' })
    load()
  }

  async function remove(id) {
    await api(`/todos/${id}`, { method: 'DELETE' })
    load()
  }

  async function logout() {
    await api('/auth/logout', { method: 'POST' })
    onLogout()
  }

  return (
    <div className="container todos-container">
      <h2>Your Todos</h2>
      <form className="todo-form" onSubmit={addTodo}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="New todo..."
        />
        <button type="submit">Add</button>
        <button type="button" className="secondary" onClick={logout}>Logout</button>
      </form>
      {error && <p className="error">{error}</p>}
      <ul className="todo-list">
        {Array.isArray(todos) && todos.map((t) => (
          <li key={t.id} className="todo-item">
            <label>
              <input
                type="checkbox"
                checked={t.completed}
                onChange={() => toggle(t.id)}
              />
              <span className={`todo-text ${t.completed ? 'completed' : ''}`}>
                {t.text}
              </span>
            </label>
            <button className="danger" onClick={() => remove(t.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  )
}


