import { Router } from 'express'
import bcrypt from 'bcrypt'
import { config } from '../config.js'

const router = Router()

const regenerateSession = (request) => new Promise((resolve, reject) => {
  request.session.regenerate((error) => (error ? reject(error) : resolve()))
})

const saveSession = (request) => new Promise((resolve, reject) => {
  request.session.save((error) => (error ? reject(error) : resolve()))
})

router.post('/login', async (request, response, next) => {
  try {
    const username = typeof request.body?.username === 'string' ? request.body.username.trim() : ''
    const password = typeof request.body?.password === 'string' ? request.body.password : ''
    const passwordMatches = await bcrypt.compare(password, config.adminPasswordHash)

    if (username !== config.adminUsername || !passwordMatches) {
      return response.status(401).json({ message: '用户名或密码错误。' })
    }

    await regenerateSession(request)
    request.session.user = { username: config.adminUsername }
    await saveSession(request)

    return response.json({ user: request.session.user })
  } catch (error) {
    return next(error)
  }
})

router.post('/logout', (request, response, next) => {
  if (!request.session) {
    response.clearCookie('match_archive_session')
    return response.status(204).end()
  }

  return request.session.destroy((error) => {
    if (error) return next(error)
    response.clearCookie('match_archive_session', {
      httpOnly: true,
      sameSite: 'lax',
      secure: config.nodeEnv === 'production',
    })
    return response.status(204).end()
  })
})

router.get('/me', (request, response) => {
  if (!request.session?.user) {
    return response.status(401).json({ message: '当前未登录。' })
  }

  return response.json({ user: request.session.user })
})

export default router
