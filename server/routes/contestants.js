import { Router } from 'express'
import { db, mapContestantRow } from '../db.js'
import { requireAuth } from '../authMiddleware.js'

const router = Router()
const allowedValuesStatuses = new Set(['match', 'partial', 'mismatch'])

router.use(requireAuth)

const normalizeOptionalString = (value, fieldName) => {
  if (value === null || value === undefined || value === '') return null
  if (typeof value !== 'string') throw new Error(`${fieldName}格式不正确。`)
  const normalized = value.trim()
  return normalized || null
}

const normalizeAge = (value) => {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  if (!Number.isInteger(number) || number < 0) {
    throw new Error('年龄必须是非负整数。')
  }
  return number
}

const normalizeScore = (value, fieldName) => {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  if (!Number.isFinite(number) || number < 0 || number > 10) {
    throw new Error(`${fieldName}必须在 0～10 之间。`)
  }
  return number
}

const normalizeValuesStatus = (value) => {
  if (value === null || value === undefined || value === '') return null
  if (!allowedValuesStatuses.has(value)) {
    throw new Error('三观状态不正确。')
  }
  return value
}

const normalizeContestantPayload = (body = {}) => ({
  name: normalizeOptionalString(body.name, '姓名'),
  season: normalizeOptionalString(body.season, '赛季'),
  age: normalizeAge(body.age),
  valuesStatus: normalizeValuesStatus(body.valuesStatus),
  appearance: normalizeScore(body.scores?.appearance, '颜值评分'),
  family: normalizeScore(body.scores?.familyBackground, '家境评分'),
  ability: normalizeScore(body.scores?.capability, '能力评分'),
})

const parseContestantId = (value) => {
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}

router.get('/', (_request, response) => {
  const rows = db.prepare(`
    SELECT id, name, season, age, values_status, appearance, family, ability, created_at, updated_at
    FROM contestants
    ORDER BY id ASC
  `).all()

  return response.json({ contestants: rows.map(mapContestantRow) })
})

router.post('/', (request, response) => {
  try {
    const contestant = normalizeContestantPayload(request.body)
    const result = db.prepare(`
      INSERT INTO contestants (
        name, season, age, values_status, appearance, family, ability
      ) VALUES (
        @name, @season, @age, @valuesStatus, @appearance, @family, @ability
      )
    `).run(contestant)

    const row = db.prepare('SELECT * FROM contestants WHERE id = ?').get(result.lastInsertRowid)
    return response.status(201).json({ contestant: mapContestantRow(row) })
  } catch (error) {
    return response.status(400).json({ message: error.message })
  }
})

router.put('/:id', (request, response) => {
  const id = parseContestantId(request.params.id)
  if (!id) return response.status(400).json({ message: '嘉宾 ID 不正确。' })

  try {
    const contestant = normalizeContestantPayload(request.body)
    const result = db.prepare(`
      UPDATE contestants
      SET
        name = @name,
        season = @season,
        age = @age,
        values_status = @valuesStatus,
        appearance = @appearance,
        family = @family,
        ability = @ability,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = @id
    `).run({ ...contestant, id })

    if (result.changes === 0) {
      return response.status(404).json({ message: '未找到该嘉宾。' })
    }

    const row = db.prepare('SELECT * FROM contestants WHERE id = ?').get(id)
    return response.json({ contestant: mapContestantRow(row) })
  } catch (error) {
    return response.status(400).json({ message: error.message })
  }
})

router.delete('/:id', (request, response) => {
  const id = parseContestantId(request.params.id)
  if (!id) return response.status(400).json({ message: '嘉宾 ID 不正确。' })

  const result = db.prepare('DELETE FROM contestants WHERE id = ?').run(id)
  if (result.changes === 0) {
    return response.status(404).json({ message: '未找到该嘉宾。' })
  }

  return response.status(204).end()
})

export default router
