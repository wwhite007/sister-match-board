import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

const serverDirectory = path.dirname(fileURLToPath(import.meta.url))

dotenv.config({ path: path.join(serverDirectory, '.env'), quiet: true })

const nodeEnv = process.env.NODE_ENV || 'development'

const requiredEnvironmentValue = (name) => {
  const value = process.env[name]
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`)
  }
  return value
}

export const config = {
  port: Number(process.env.PORT || 3001),
  host: process.env.HOST || (nodeEnv === 'production' ? '0.0.0.0' : '127.0.0.1'),
  nodeEnv,
  adminUsername: requiredEnvironmentValue('ADMIN_USERNAME'),
  adminPasswordHash: requiredEnvironmentValue('ADMIN_PASSWORD_HASH'),
  sessionSecret: requiredEnvironmentValue('SESSION_SECRET'),
  databasePath: process.env.DB_PATH
    ? path.resolve(process.cwd(), process.env.DB_PATH)
    : path.join(serverDirectory, 'data', 'match-archive.db'),
  serverDirectory,
}
