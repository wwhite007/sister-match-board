import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import bcrypt from 'bcrypt'
import supertest from 'supertest'

const testDatabasePath = path.join(os.tmpdir(), `match-archive-api-${process.pid}.db`)

process.env.NODE_ENV = 'test'
process.env.PORT = '3001'
process.env.DB_PATH = testDatabasePath
process.env.ADMIN_USERNAME = 'admin'
process.env.ADMIN_PASSWORD_HASH = await bcrypt.hash('admin123', 4)
process.env.SESSION_SECRET = 'integration-test-session-secret-with-enough-length'

const { app } = await import('../app.js')
const { closeDatabase, db } = await import('../db.js')

after(() => {
  closeDatabase()
  for (const suffix of ['', '-shm', '-wal']) {
    fs.rmSync(`${testDatabasePath}${suffix}`, { force: true })
  }
})

test('authentication and contestant CRUD flow', async () => {
  const anonymous = supertest(app)
  await anonymous.get('/api/contestants').expect(401)
  await anonymous.get('/api/auth/me').expect(401)
  await anonymous.post('/api/auth/login').send({ username: 'admin', password: 'wrong' }).expect(401)

  const admin = supertest.agent(app)
  const loginResponse = await admin
    .post('/api/auth/login')
    .send({ username: 'admin', password: 'admin123' })
    .expect(200)

  assert.equal(loginResponse.body.user.username, 'admin')
  assert.match(loginResponse.headers['set-cookie'][0], /HttpOnly/i)
  assert.match(loginResponse.headers['set-cookie'][0], /SameSite=Lax/i)

  const meResponse = await admin.get('/api/auth/me').expect(200)
  assert.equal(meResponse.body.user.username, 'admin')
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM sessions').get().count, 1)

  const initialResponse = await admin.get('/api/contestants').expect(200)
  assert.equal(initialResponse.body.contestants.length, 4)

  const createResponse = await admin.post('/api/contestants').send({
    name: null,
    season: null,
    age: null,
    valuesStatus: null,
    scores: { appearance: null, familyBackground: null, capability: null },
  }).expect(201)

  const contestantId = createResponse.body.contestant.id
  assert.equal(createResponse.body.contestant.name, null)
  assert.equal(createResponse.body.contestant.scores.appearance, null)

  const updateResponse = await admin.put(`/api/contestants/${contestantId}`).send({
    name: '测试嘉宾',
    season: 'S9',
    age: 26,
    valuesStatus: 'partial',
    scores: { appearance: 8.2, familyBackground: null, capability: 6.4 },
  }).expect(200)

  assert.equal(updateResponse.body.contestant.name, '测试嘉宾')
  assert.equal(updateResponse.body.contestant.scores.familyBackground, null)

  await admin.put(`/api/contestants/${contestantId}`).send({ age: -1, scores: {} }).expect(400)
  await admin.delete(`/api/contestants/${contestantId}`).expect(204)

  const afterDelete = await admin.get('/api/contestants').expect(200)
  assert.equal(afterDelete.body.contestants.length, 4)

  await admin.post('/api/auth/logout').expect(204)
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM sessions').get().count, 0)
  await admin.get('/api/auth/me').expect(401)
  await admin.get('/api/contestants').expect(401)
})
