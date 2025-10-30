import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import dotenv from 'dotenv'
import authRoutes from './auth.js'
import todoRoutes from './todos.js'
import { ensureSchema } from './db.js'

dotenv.config()

const app = express()

// Basic JSON body parsing and cookie handling
app.use(express.json())
app.use(cookieParser())

// Allow the Vite dev server to talk to us with cookies during development
// Accept both localhost and 127.0.0.1 origins commonly used by Vite
const corsOptions = {
  credentials: true,
  origin: (origin, callback) => {
    if (!origin) return callback(null, true) // allow same-origin tools/curl
    const allowed = [
      'http://localhost:5173',
      'http://127.0.0.1:5173'
    ]
    return callback(null, allowed.includes(origin))
  },
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}
app.use(cors(corsOptions))
app.options('*', cors(corsOptions))

app.get('/api/health', (_req, res) => res.json({ ok: true }))
app.use('/api/auth', authRoutes)
app.use('/api/todos', todoRoutes)

const PORT = process.env.PORT || 5174

ensureSchema()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API on http://localhost:${PORT}`)
    })
  })
  .catch((e) => {
    console.error('Schema init failed', e)
    process.exit(1)
  })


