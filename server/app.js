import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import session from 'express-session'
import { config } from './config.js'
import { db, initializeDatabase } from './db.js'
import { SQLiteSessionStore } from './sessionStore.js'
import authRoutes from './routes/auth.js'
import contestantRoutes from './routes/contestants.js'

initializeDatabase()

export const app = express()

app.disable('x-powered-by')
app.set('trust proxy', 1)
app.use(express.json({ limit: '100kb' }))
app.use(session({
  store: new SQLiteSessionStore(db),
  name: 'match_archive_session',
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.nodeEnv === 'production',
    maxAge: 1000 * 60 * 60 * 8,
  },
}))

app.use('/api/auth', authRoutes)
app.use('/api/contestants', contestantRoutes)
app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.use('/api', (_request, response) => {
  response.status(404).json({ message: '接口不存在。' })
})

const distDirectory = path.resolve(config.serverDirectory, '..', 'dist')
if (fs.existsSync(distDirectory)) {
  app.use('/sister-match-board', express.static(distDirectory))
  app.get('/', (_request, response) => response.redirect('/sister-match-board/'))
  app.get('/sister-match-board/*', (_request, response) => {
    response.sendFile(path.join(distDirectory, 'index.html'))
  })
}

app.use((error, _request, response, _next) => {
  console.error(error)
  response.status(500).json({ message: '服务器暂时无法处理该请求。' })
})

export const startServer = () => app.listen(config.port, config.host, () => {
  console.log(`MATCH ARCHIVE server running at http://${config.host}:${config.port}`)
})

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isDirectRun) startServer()
