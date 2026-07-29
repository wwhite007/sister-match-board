import {
  CalendarClock,
  Check,
  CircleAlert,
  ClipboardList,
  LockKeyhole,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { getContestantOverallScore, isSecondStageUnlocked } from '../utils/score.js'
import { getValuesStatus } from '../utils/values.js'
import ModalShell from './ModalShell.jsx'
import ScoreRadarChart from './ScoreRadarChart.jsx'
import ValuesBadge from './ValuesBadge.jsx'

function ContestantModal({ contestant, onClose }) {
  const isUnlocked = isSecondStageUnlocked(contestant.valuesStatus)
  const isPartial = contestant.valuesStatus === 'partial'
  const overallScore = getContestantOverallScore(contestant)
  const statusInfo = getValuesStatus(contestant.valuesStatus)
  const titleId = `contestant-modal-${contestant.id}`

  return (
    <ModalShell onClose={onClose} labelledBy={titleId} className="contestant-modal">
      <div className="modal-profile-header">
        <div className="modal-profile-copy">
          <div className="modal-kicker"><ScanLine size={15} aria-hidden="true" /> PERSONAL ANALYSIS PANEL</div>
          <div className="modal-title-line">
            <h2 id={titleId}>{contestant.name}</h2>
            <ValuesBadge status={contestant.valuesStatus} />
          </div>
          <p>{contestant.age} 岁 <span>/</span> {contestant.season} 赛季 <span>/</span> {statusInfo.description}</p>
        </div>

        <div className="modal-overall">
          <span>综合评分</span>
          <strong>{overallScore === null ? '--' : overallScore.toFixed(1)}</strong>
          <small>{overallScore === null ? '未计算' : '/ 10'}</small>
        </div>
      </div>

      <div className="modal-meta-line">
        <span>ARCHIVE ID / {contestant.id.toUpperCase()}</span>
        <span><CalendarClock size={14} aria-hidden="true" /> 更新于 {contestant.updatedAt}</span>
      </div>

      <div className="modal-stage-progress" aria-label="评分阶段进度">
        <div className={`modal-stage modal-stage--${contestant.valuesStatus}`}>
          <span>01</span>
          <div><small>VALUES GATE</small><strong>第一阶段：三观筛选</strong><em>{statusInfo.shortLabel}</em></div>
          {contestant.valuesStatus === 'mismatch' ? <CircleAlert aria-hidden="true" /> : <Check aria-hidden="true" />}
        </div>
        <div className="modal-stage-connector" aria-hidden="true"><span /></div>
        <div className={`modal-stage ${isUnlocked ? 'is-unlocked' : 'is-locked'}`}>
          <span>02</span>
          <div><small>METRIC SCAN</small><strong>第二阶段：三维量化</strong><em>{isPartial ? '条件性解锁' : isUnlocked ? '已解锁' : '已锁定'}</em></div>
          {isUnlocked ? <ShieldCheck aria-hidden="true" /> : <LockKeyhole aria-hidden="true" />}
        </div>
      </div>

      {isPartial && (
        <div className="observation-alert" role="note">
          <CircleAlert size={19} aria-hidden="true" />
          <div><strong>仍需继续观察</strong><span>第二阶段为条件性解锁，当前结果仅代表阶段记录。</span></div>
        </div>
      )}

      {isUnlocked ? (
        <section className="analysis-panel" aria-labelledby={`radar-title-${contestant.id}`}>
          <div className="analysis-panel__heading">
            <div>
              <p><Sparkles size={14} aria-hidden="true" /> DIMENSIONAL PROFILE</p>
              <h3 id={`radar-title-${contestant.id}`}>三维评分雷达</h3>
            </div>
            <span>RANGE 0—10</span>
          </div>
          <ScoreRadarChart scores={contestant.scores} contestantId={contestant.id} />
        </section>
      ) : (
        <section className="locked-analysis" aria-labelledby={`locked-title-${contestant.id}`}>
          <div className="locked-analysis__icon"><LockKeyhole size={36} aria-hidden="true" /></div>
          <p>STAGE 02 LOCKED</p>
          <h3 id={`locked-title-${contestant.id}`}>三观筛选未通过，后续维度不再评估</h3>
          <span>本档案不会显示具体评分、综合分或雷达图。</span>
        </section>
      )}

      <div className="modal-notes-grid">
        <section>
          <p className="notes-kicker"><ClipboardList size={14} aria-hidden="true" /> 阶段摘要</p>
          <p className="summary-copy">{contestant.summary}</p>
        </section>
        <section>
          <p className="notes-kicker"><Check size={14} aria-hidden="true" /> 演示优势</p>
          <ul>{contestant.strengths.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
        <section>
          <p className="notes-kicker"><CircleAlert size={14} aria-hidden="true" /> 待观察</p>
          <ul>{contestant.observations.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      </div>
    </ModalShell>
  )
}

export default ContestantModal
