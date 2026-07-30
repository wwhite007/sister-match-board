import {
  ArrowUpRight,
  CalendarClock,
  Eye,
  Landmark,
  LockKeyhole,
  Pencil,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react'
import { getContestantOverallScore, isSecondStageUnlocked } from '../utils/score.js'
import { getValuesStatus } from '../utils/values.js'
import ValuesBadge from './ValuesBadge.jsx'
import ScoreBar from './ScoreBar.jsx'

const scoreRows = [
  { key: 'appearance', label: '颜值', icon: Sparkles, accent: 'blue' },
  { key: 'familyBackground', label: '家境', icon: Landmark, accent: 'purple' },
  { key: 'capability', label: '能力', icon: Zap, accent: 'cyan' },
]

const displayText = (value) => (value === null || value === undefined || value === '' ? '未填写' : value)

function ContestantCard({ contestant, onOpen, onEdit, onDelete }) {
  const statusKey = contestant.valuesStatus || 'unfilled'
  const isUnlocked = isSecondStageUnlocked(contestant.valuesStatus)
  const overallScore = getContestantOverallScore(contestant)
  const statusInfo = getValuesStatus(statusKey)
  const displayName = contestant.name || '未命名嘉宾'
  const filledScoreCount = Object.values(contestant.scores).filter((value) => value !== null && value !== undefined).length

  const handleKeyDown = (event) => {
    if (event.target !== event.currentTarget) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onOpen()
    }
  }

  const stopAndRun = (callback) => (event) => {
    event.stopPropagation()
    callback()
  }

  return (
    <article className={`contestant-card contestant-card--${statusKey}`} onClick={onOpen} onKeyDown={handleKeyDown} tabIndex="0" aria-label={`查看 ${displayName} 的嘉宾档案`}>
      <div className="card-scanline" aria-hidden="true" />
      <div className="card-topline">
        <span className="season-plate">{displayText(contestant.season)}</span>
        <span className="archive-id">ID / {String(contestant.id).padStart(4, '0')}</span>
      </div>

      <div className="card-profile">
        <div className="profile-monogram" aria-hidden="true">{displayName.slice(0, 1).toUpperCase()}</div>
        <div>
          <p className="profile-label">CONTESTANT PROFILE</p>
          <h3>{displayName}</h3>
          <p>{contestant.age === null ? '年龄未填写' : `${contestant.age} 岁`} · {statusInfo.description}</p>
        </div>
        <ValuesBadge status={contestant.valuesStatus} compact />
      </div>

      <div className={`score-console-card ${isUnlocked ? '' : 'is-locked'}`}>
        <div className="score-console-card__header"><span>STAGE 02 / METRICS</span><span>{isUnlocked ? 'AVAILABLE' : 'LOCKED'}</span></div>
        {isUnlocked ? (
          <div className="score-layout">
            <div className="score-rows">
              {scoreRows.map((row) => <ScoreBar key={row.key} label={row.label} value={contestant.scores[row.key]} icon={row.icon} accent={row.accent} />)}
            </div>
            <div className={`overall-dial ${overallScore === null ? 'is-missing' : ''}`} style={{ '--dial-progress': `${(overallScore ?? 0) * 10}%` }} aria-label={overallScore === null ? '综合分未计算' : `综合分 ${overallScore.toFixed(1)}，满分 10 分`}>
              <div><strong>{overallScore === null ? '--' : overallScore.toFixed(1)}</strong><span>{overallScore === null ? '待补完整' : '综合分'}</span></div>
            </div>
          </div>
        ) : (
          <div className="locked-card-panel"><LockKeyhole size={25} aria-hidden="true" /><div><strong>止于三观筛选阶段</strong><span>后续维度不再评估</span></div></div>
        )}
      </div>

      <div className="tag-row" aria-label="嘉宾标签"><span>#{statusInfo.label}</span><span>#{filledScoreCount}/3 维已录入</span></div>

      <div className="card-footer">
        <span><CalendarClock size={14} aria-hidden="true" /> 更新于 {contestant.updatedAt?.slice(0, 10) || '未填写'}</span>
        <div className="card-action-buttons">
          <button type="button" onClick={stopAndRun(onOpen)} title="查看详情"><Eye size={16} aria-hidden="true" /><span>查看</span><ArrowUpRight size={15} aria-hidden="true" /></button>
          <button type="button" onClick={stopAndRun(onEdit)} title="编辑档案"><Pencil size={15} aria-hidden="true" /><span>编辑</span></button>
          <button className="card-delete-button" type="button" onClick={stopAndRun(onDelete)} title="删除档案"><Trash2 size={15} aria-hidden="true" /><span className="sr-only">删除</span></button>
        </div>
      </div>
    </article>
  )
}

export default ContestantCard
