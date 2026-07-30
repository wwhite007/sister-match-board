import session from 'express-session'

const DEFAULT_SESSION_TTL = 1000 * 60 * 60 * 8

const getExpiresAt = (sessionData) => {
  const expires = sessionData?.cookie?.expires
  if (expires) {
    const expiresAt = new Date(expires).getTime()
    if (Number.isFinite(expiresAt)) return expiresAt
  }

  const originalMaxAge = Number(sessionData?.cookie?.originalMaxAge)
  return Date.now() + (Number.isFinite(originalMaxAge) ? originalMaxAge : DEFAULT_SESSION_TTL)
}

export class SQLiteSessionStore extends session.Store {
  constructor(database) {
    super()
    this.database = database

    this.database.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        sid TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        expires_at INTEGER NOT NULL
      )
    `)

    this.getStatement = this.database.prepare(
      'SELECT data, expires_at FROM sessions WHERE sid = ?',
    )
    this.setStatement = this.database.prepare(`
      INSERT INTO sessions (sid, data, expires_at)
      VALUES (@sid, @data, @expiresAt)
      ON CONFLICT(sid) DO UPDATE SET
        data = excluded.data,
        expires_at = excluded.expires_at
    `)
    this.destroyStatement = this.database.prepare('DELETE FROM sessions WHERE sid = ?')
    this.clearStatement = this.database.prepare('DELETE FROM sessions')
    this.cleanupStatement = this.database.prepare('DELETE FROM sessions WHERE expires_at <= ?')
    this.lengthStatement = this.database.prepare(
      'SELECT COUNT(*) AS count FROM sessions WHERE expires_at > ?',
    )
  }

  get(sessionId, callback) {
    try {
      const row = this.getStatement.get(sessionId)
      if (!row) return callback(null, null)

      if (row.expires_at <= Date.now()) {
        this.destroyStatement.run(sessionId)
        return callback(null, null)
      }

      return callback(null, JSON.parse(row.data))
    } catch (error) {
      return callback(error)
    }
  }

  set(sessionId, sessionData, callback = () => {}) {
    try {
      this.cleanupStatement.run(Date.now())
      this.setStatement.run({
        sid: sessionId,
        data: JSON.stringify(sessionData),
        expiresAt: getExpiresAt(sessionData),
      })
      return callback(null)
    } catch (error) {
      return callback(error)
    }
  }

  touch(sessionId, sessionData, callback = () => {}) {
    return this.set(sessionId, sessionData, callback)
  }

  destroy(sessionId, callback = () => {}) {
    try {
      this.destroyStatement.run(sessionId)
      return callback(null)
    } catch (error) {
      return callback(error)
    }
  }

  clear(callback = () => {}) {
    try {
      this.clearStatement.run()
      return callback(null)
    } catch (error) {
      return callback(error)
    }
  }

  length(callback) {
    try {
      const { count } = this.lengthStatement.get(Date.now())
      return callback(null, count)
    } catch (error) {
      return callback(error)
    }
  }
}
