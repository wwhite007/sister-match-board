import fs from 'node:fs'
import path from 'node:path'
import Database from 'better-sqlite3'
import { config } from './config.js'

fs.mkdirSync(path.dirname(config.databasePath), { recursive: true })

export const db = new Database(config.databasePath)

db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

const seedContestants = [
  {
    name: 'ybj',
    season: 'S0',
    age: 22,
    valuesStatus: 'match',
    appearance: 6.8,
    family: 5.8,
    ability: 5,
  },
  {
    name: 'doc',
    season: 'S0',
    age: 30,
    valuesStatus: 'match',
    appearance: 6.5,
    family: 6.8,
    ability: 7,
  },
  {
    name: '摩洛哥哥',
    season: 'S1',
    age: 25,
    valuesStatus: 'match',
    appearance: 7,
    family: 7,
    ability: 6,
  },
  {
    name: '男高',
    season: 'S2',
    age: 18,
    valuesStatus: 'partial',
    appearance: 6.8,
    family: 6.2,
    ability: 4.5,
  },
]

export const initializeDatabase = () => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS contestants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      season TEXT,
      age INTEGER,
      values_status TEXT,
      appearance REAL,
      family REAL,
      ability REAL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CHECK (age IS NULL OR age >= 0),
      CHECK (appearance IS NULL OR (appearance >= 0 AND appearance <= 10)),
      CHECK (family IS NULL OR (family >= 0 AND family <= 10)),
      CHECK (ability IS NULL OR (ability >= 0 AND ability <= 10)),
      CHECK (values_status IS NULL OR values_status IN ('match', 'partial', 'mismatch'))
    )
  `)

  const { count } = db.prepare('SELECT COUNT(*) AS count FROM contestants').get()
  if (count > 0) return

  const insert = db.prepare(`
    INSERT INTO contestants (
      name, season, age, values_status, appearance, family, ability
    ) VALUES (
      @name, @season, @age, @valuesStatus, @appearance, @family, @ability
    )
  `)

  db.transaction((items) => {
    items.forEach((item) => insert.run(item))
  })(seedContestants)
}

export const mapContestantRow = (row) => ({
  id: row.id,
  name: row.name,
  season: row.season,
  age: row.age,
  valuesStatus: row.values_status,
  scores: {
    appearance: row.appearance,
    familyBackground: row.family,
    capability: row.ability,
  },
  createdAt: row.created_at,
  updatedAt: row.updated_at,
})

export const closeDatabase = () => {
  if (db.open) db.close()
}
