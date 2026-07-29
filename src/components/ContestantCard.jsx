import {
  ArrowUpRight,
  CalendarClock,
  Eye,
  Landmark,
  LockKeyhole,
  Sparkles,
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

function ContestantCard({ contestant, onOpen }) {
  const isUnlocked = isSecondStageUnlocked(contestant.valuesStatus)
  const overallScore = getContestantOverallScore(contestant)
  const statusInfo = getValuesStatus(contestant.valuesStatus)

  const handleKeyDown = (event) => {
    if (event.target !== event.currentTarget) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onOpen()
    }
  }

  const handleButtonClick = (event) => {
    event.stopPropagation()
    onOpen()
  }

  return (
    <article
      className={`contestant-card contestant-card--${contestant.valuesStatus}`}
      onClick={onOpen}
      onKeyDown={handleKeyDown}
      tabIndex="0"
      aria-label={`查看 ${contestant.name} 的嘉宾档案`}
    >
      <div className="card-scanline" aria-hidden="true" />
      <div className="card-topline">
        <span className="season-plate">{contestant.season}</span>
        <span className="archive-id">ID / {contestant.id.toUpperCase()}</span>
      </div>

      <div className="card-profile">
        <div className="profile-monogram" aria-hidden="true">{contestant.name.slice(0, 1).toUpperCase()}</div>
        <div>
          <p className="profile-label">CONTESTANT PROFILE</p>
          <h3>{contestant.name}</h3>
          <p>{contestant.age} 岁 · {statusInfo.description}</p>
        </div>
        <ValuesBadge status={contestant.valuesStatus} compact />
      </div>

      <div className={`score-console-card ${isUnlocked ? '' : 'is-locked'}`}>
        <div className="score-console-card__header">
          <span>STAGE 02 / METRICS</span>
          <span>{isUnlocked ? 'UNLOCKED' : 'LOCKED'}</span>
        </div>

        {isUnlocked ? (
          <div className="score-layout">
            <div className="score-rows">
              {scoreRows.map((row) => (
                <ScoreBar
                  key={row.key}
                  label={row.label}
                  value={contestant.scores[row.key]}
                  icon={row.icon}
                  accent={row.accent}
                />
              ))}
            </div>
            <div
              className="overall-dial"
              style={{ '--dial-progress': `${overallScore * 10}%` }}
              aria-label={`综合分 ${overallScore.toFixed(1)}，满分 10 分`}
            >
              <div>
                <strong>{overallScore.toFixed(1)}</strong>
                <span>综合分</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="locked-card-panel">
            <LockKeyhole size={25} aria-hidden="true" />
            <div>
              <strong>止于三观筛选阶段</strong>
              <span>后续维度不再评估</span>
            </div>
          </div>
        )}
      </div>

      <div className="tag-row" aria-label="嘉宾标签">
        {contestant.tags.map((tag) => <span key={tag}>#{tag}</span>)}
      </div>

      <div className="card-footer">
        <span><CalendarClock size={14} aria-hidden="true" /> 更新于 {contestant.updatedAt}</span>
        <button type="button" onClick={handleButtonClick}>
          {isUnlocked ? <Eye size={16} aria-hidden="true" /> : <LockKeyhole size={16} aria-hidden="true" />}
          {isUnlocked ? '查看三维面板' : '查看筛选结果'}
          <ArrowUpRight size={15} aria-hidden="true" />
        </button>
      </div>
    </article>
  )
}

export default ContestantCard
