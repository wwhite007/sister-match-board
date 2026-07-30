import { useMemo, useState } from 'react'
import { CircleAlert, Eraser, LoaderCircle, Save, SlidersHorizontal, UserRound } from 'lucide-react'
import ModalShell from './ModalShell.jsx'

const valuesStatusOptions = [
  { value: '', label: '未填写', description: '暂不作出三观评价' },
  { value: 'match', label: '符合', description: '完整通过第一阶段' },
  { value: 'partial', label: '基本符合', description: '保留继续观察提示' },
  { value: 'mismatch', label: '不符合', description: '停止后续评估' },
]

const scoreFields = [
  { key: 'appearance', label: '颜值', accent: 'blue' },
  { key: 'familyBackground', label: '家境', accent: 'purple' },
  { key: 'capability', label: '能力', accent: 'cyan' },
]

const nullableInputValue = (value) => (value === null || value === undefined ? '' : String(value))
const nullableNumber = (value) => (value === '' ? null : Number(value))

const createInitialValues = (contestant) => ({
  name: contestant?.name || '',
  age: nullableInputValue(contestant?.age),
  season: contestant?.season || '',
  valuesStatus: contestant?.valuesStatus || '',
  scores: {
    appearance: nullableInputValue(contestant?.scores?.appearance),
    familyBackground: nullableInputValue(contestant?.scores?.familyBackground),
    capability: nullableInputValue(contestant?.scores?.capability),
  },
})

function ContestantForm({ mode, contestant, seasonOptions = [], onSave, onClose }) {
  const [values, setValues] = useState(() => createInitialValues(contestant))
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const titleId = useMemo(() => `contestant-form-${mode}-${contestant?.id || 'new'}`, [contestant?.id, mode])
  const seasonListId = `${titleId}-season-options`

  const updateScore = (key, value) => {
    setValues((current) => ({ ...current, scores: { ...current.scores, [key]: value } }))
  }

  const validate = () => {
    if (values.age !== '') {
      const age = Number(values.age)
      if (!Number.isInteger(age) || age < 0) return '年龄填写后必须是非负整数。'
    }

    for (const field of scoreFields) {
      const score = values.scores[field.key]
      if (score === '') continue
      const number = Number(score)
      if (!Number.isFinite(number) || number < 0 || number > 10) {
        return `${field.label}评分填写后必须在 0～10 之间。`
      }
    }

    return ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    setError('')
    setIsSaving(true)
    try {
      await onSave({
        name: values.name.trim() || null,
        age: nullableNumber(values.age),
        season: values.season.trim() || null,
        valuesStatus: values.valuesStatus || null,
        scores: {
          appearance: nullableNumber(values.scores.appearance),
          familyBackground: nullableNumber(values.scores.familyBackground),
          capability: nullableNumber(values.scores.capability),
        },
      })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <ModalShell onClose={onClose} labelledBy={titleId} className="contestant-form-modal">
      <form className="contestant-form" onSubmit={handleSubmit}>
        <header className="contestant-form__header">
          <p><SlidersHorizontal size={15} aria-hidden="true" /> ARCHIVE EDITOR</p>
          <h2 id={titleId}>{mode === 'edit' ? '编辑嘉宾档案' : '添加嘉宾档案'}</h2>
          <span>所有字段均为可选；未填写内容会以 null 保存。</span>
        </header>

        <section className="form-section" aria-labelledby={`${titleId}-basic`}>
          <div className="form-section__heading">
            <span>01</span><div><p>BASIC PROFILE</p><h3 id={`${titleId}-basic`}>基础信息</h3></div>
          </div>
          <div className="form-grid form-grid--three">
            <label className="form-field">
              <span>姓名 <em>可选</em></span>
              <input type="text" value={values.name} onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))} placeholder="未填写时显示为未命名嘉宾" />
            </label>
            <label className="form-field">
              <span>年龄 <em>可选</em></span>
              <input type="number" min="0" step="1" value={values.age} onChange={(event) => setValues((current) => ({ ...current, age: event.target.value }))} placeholder="非负整数" />
            </label>
            <label className="form-field">
              <span>赛季 <em>可选</em></span>
              <input
                type="text"
                list={seasonOptions.length > 0 ? seasonListId : undefined}
                value={values.season}
                onChange={(event) => setValues((current) => ({ ...current, season: event.target.value }))}
                placeholder="选择已有赛季或输入新赛季"
              />
              {seasonOptions.length > 0 && (
                <datalist id={seasonListId}>
                  {seasonOptions.map((season) => <option value={season} key={season} />)}
                </datalist>
              )}
            </label>
          </div>
        </section>

        <section className="form-section" aria-labelledby={`${titleId}-values`}>
          <div className="form-section__heading">
            <span>02</span><div><p>VALUES GATE</p><h3 id={`${titleId}-values`}>三观评价 <em>可选</em></h3></div>
          </div>
          <div className="values-options">
            {valuesStatusOptions.map((option) => (
              <label className={`values-option values-option--${option.value || 'unfilled'} ${values.valuesStatus === option.value ? 'is-selected' : ''}`} key={option.value || 'unfilled'}>
                <input type="radio" name="valuesStatus" value={option.value} checked={values.valuesStatus === option.value} onChange={(event) => setValues((current) => ({ ...current, valuesStatus: event.target.value }))} />
                <span><strong>{option.label}</strong><small>{option.description}</small></span>
              </label>
            ))}
          </div>
        </section>

        <section className="form-section" aria-labelledby={`${titleId}-scores`}>
          <div className="form-section__heading">
            <span>03</span><div><p>METRIC INPUT</p><h3 id={`${titleId}-scores`}>三维评分</h3></div>
          </div>
          <div className="score-input-list">
            {scoreFields.map((field) => {
              const value = values.scores[field.key]
              return (
                <div className={`score-input-row score-input-row--${field.accent}`} key={field.key}>
                  <div className="score-input-row__label"><strong>{field.label}</strong><span>可选 · 0～10</span></div>
                  <input
                    className="score-number-input"
                    type="number"
                    min="0"
                    max="10"
                    step="0.1"
                    value={value}
                    onChange={(event) => updateScore(field.key, event.target.value)}
                    aria-label={`${field.label}数字评分`}
                    placeholder="未填写"
                  />
                  <input
                    className="score-range-input"
                    type="range"
                    min="0"
                    max="10"
                    step="0.1"
                    value={value === '' ? 0 : value}
                    onChange={(event) => updateScore(field.key, event.target.value)}
                    aria-label={`${field.label}评分滑块`}
                  />
                  <output>{value === '' ? '未填写' : Number(value).toFixed(1)}</output>
                  <button type="button" onClick={() => updateScore(field.key, '')} disabled={value === ''} aria-label={`清空${field.label}评分`} title="清空评分"><Eraser size={15} aria-hidden="true" /></button>
                </div>
              )
            })}
          </div>
        </section>

        {error && <div className="form-error" role="alert"><CircleAlert size={17} aria-hidden="true" /> {error}</div>}

        <footer className="contestant-form__actions">
          <p><UserRound size={14} aria-hidden="true" /> 不完整档案也可以保存，后续随时补充。</p>
          <div><button className="form-cancel-button" type="button" onClick={onClose} disabled={isSaving}>取消</button><button className="form-save-button" type="submit" disabled={isSaving}>{isSaving ? <LoaderCircle className="spin" size={17} aria-hidden="true" /> : <Save size={17} aria-hidden="true" />}{isSaving ? '正在保存' : '保存档案'}</button></div>
        </footer>
      </form>
    </ModalShell>
  )
}

export default ContestantForm
