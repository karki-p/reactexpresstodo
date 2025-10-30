import express from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { pool } from './db.js'

const router = express.Router()

const COOKIE_NAME = 'token'
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7 // 7 days

function signJwt(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET || 'change_me', {
    expiresIn: TOKEN_TTL_SECONDS
  })
}

export function authMiddleware(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME]
  if (!token) return res.status(401).json({ error: 'Unauthorized' })
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'change_me')
    req.user = { id: decoded.id, email: decoded.email }
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid token' })
  }
}

router.post('/signup', async (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' })
  try {
    const passwordHash = await bcrypt.hash(password, 10)
    const { rows } = await pool.query(
      'insert into users(email, password_hash) values($1,$2) returning id, email',
      [email, passwordHash]
    )
    const user = rows[0]
    const token = signJwt({ id: user.id, email: user.email })
    res.cookie(COOKIE_NAME, token, { httpOnly: true, sameSite: 'lax' })
    return res.status(201).json({ id: user.id, email: user.email })
  } catch (e) {
    if (e.code === '23505') return res.status(409).json({ error: 'Email already registered' })
    return res.status(500).json({ error: 'Signup failed' })
  }
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' })
  const { rows } = await pool.query('select id, email, password_hash from users where email=$1', [email])
  const user = rows[0]
  if (!user) return res.status(401).json({ error: 'Invalid credentials' })
  const ok = await bcrypt.compare(password, user.password_hash)
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' })
  const token = signJwt({ id: user.id, email: user.email })
  res.cookie(COOKIE_NAME, token, { httpOnly: true, sameSite: 'lax' })
  return res.json({ id: user.id, email: user.email })
})

router.post('/logout', (req, res) => {
  res.clearCookie(COOKIE_NAME)
  return res.json({ ok: true })
})

router.get('/me', authMiddleware, (req, res) => {
  return res.json({ id: req.user.id, email: req.user.email })
})

export default router


