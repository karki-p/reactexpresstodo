import express from 'express'
import { pool } from './db.js'
import { authMiddleware } from './auth.js'

const router = express.Router()

router.use(authMiddleware)

// Get todos for the logged-in user
router.get('/', async (req, res) => {
  const { rows } = await pool.query(
    'select id, text, completed from todos where user_id=$1 order by id desc',
    [req.user.id]
  )
  return res.json(rows)
})

// Create a new todo
router.post('/', async (req, res) => {
  const { text } = req.body || {}
  if (!text) return res.status(400).json({ error: 'Text required' })
  const { rows } = await pool.query(
    'insert into todos(text, user_id) values($1,$2) returning id, text, completed',
    [text, req.user.id]
  )
  return res.status(201).json(rows[0])
})

// Toggle a todo
router.patch('/:id/toggle', async (req, res) => {
  const id = Number(req.params.id)
  const { rows } = await pool.query(
    'update todos set completed = not completed where id=$1 and user_id=$2 returning id, text, completed',
    [id, req.user.id]
  )
  if (!rows[0]) return res.status(404).json({ error: 'Not found' })
  return res.json(rows[0])
})

// Delete a todo
router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const { rowCount } = await pool.query('delete from todos where id=$1 and user_id=$2', [id, req.user.id])
  if (!rowCount) return res.status(404).json({ error: 'Not found' })
  return res.json({ ok: true })
})

export default router


