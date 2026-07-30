import { CalendarClock, Check, CircleAlert, CircleDashed, ClipboardList, LockKeyhole, ScanLine, ShieldCheck, Sparkles } from 'lucide-react'
import { getContestantOverallScore, isSecondStageUnlocked } from '../utils/score.js'
import { getValuesStatus } from '../utils/values.js'
import ModalShell from './ModalShell.jsx'
import ScoreRadarChart from './ScoreRadarChart.jsx'
import ValuesBadge from './ValuesBadge.jsx'

const displayText = (value) => (value === null || value === undefined || value === '' ? '未填写' : value)

function ContestantDetailModal({ contestant, onClose }) {
  const statusKey = contestant.valuesStatus || 'unfilled'
  const isUnlocked = isSecondStageUnlocked(contestant.valuesStatus)
  const isPartial = contestant.valuesStatus === 'partial'
  const overallScore = getContestantOverallScore(contestant)
  const statusInfo = getValuesStatus(statusKey)
  const titleId = `contestant-modal-${contestant.id}`
  const displayName = contestant.name || '未命名嘉宾'
  const filledScores = Object.entries(contestant.scores).filter(([, value]) => value !== null && value !== undefined)
  const missingScoreLabels = [
    ['appearance', '颜值'], ['familyBackground', '家境'], ['capability', '能力'],
  ].filter(([key]) => contestant.scores[key] === null || contestant.scores[key] === undefined).map(([, label]) => label)

  return (
    <ModalShell onClose={onClose} labelledBy={titleId} className="contestant-modal">
      <div className="modal-profile-header">
        <div className="modal-profile-copy">
          <div className="modal-kicker"><ScanLine size={15} aria-hidden="true" /> PERSONAL ANALYSIS PANEL</div>
          <div className="modal-title-line"><h2 id={titleId}>{displayName}</h2><ValuesBadge status={contestant.valuesStatus} /></div>
          <p>{contestant.age === null ? '年龄未填写' : `${contestant.age} 岁`} <span>/</span> {contestant.season ? `${contestant.season} 赛季` : '赛季未填写'} <span>/</span> {statusInfo.description}</p>
        </div>
        <div className="modal-overall"><span>综合评分</span><strong>{overallScore === null ? '--' : overallScore.toFixed(1)}</strong><small>{overallScore === null ? '数据未完整' : '/ 10'}</small></div>
      </div>

      <div className="modal-meta-line"><span>ARCHIVE ID / {String(contestant.id).padStart(4, '0')}</span><span><CalendarClock size={14} aria-hidden="true" /> 更新于 {contestant.updatedAt?.slice(0, 10) || '未填写'}</span></div>

      <div className="modal-stage-progress" aria-label="评分阶段进度">
        <div className={`modal-stage modal-stage--${statusKey}`}><span>01</span><div><small>VALUES GATE</small><strong>第一阶段：三观筛选</strong><em>{statusInfo.shortLabel}</em></div>{statusKey === 'mismatch' ? <CircleAlert aria-hidden="true" /> : statusKey === 'unfilled' ? <CircleDashed aria-hidden="true" /> : <Check aria-hidden="true" />}</div>
        <div className="modal-stage-connector" aria-hidden="true"><span /></div>
        <div className={`modal-stage ${isUnlocked ? 'is-unlocked' : 'is-locked'}`}><span>02</span><div><small>METRIC SCAN</small><strong>第二阶段：三维量化</strong><em>{isPartial ? '条件性解锁' : isUnlocked ? '可查看已录入数据' : '已锁定'}</em></div>{isUnlocked ? <ShieldCheck aria-hidden="true" /> : <LockKeyhole aria-hidden="true" />}</div>
      </div>

      {isPartial && <div className="observation-alert" role="note"><CircleAlert size={19} aria-hidden="true" /><div><strong>仍需继续观察</strong><span>第二阶段为条件性解锁，当前结果仅代表阶段记录。</span></div></div>}
      {statusKey === 'unfilled' && <div className="unfilled-alert" role="note"><CircleDashed size={19} aria-hidden="true" /><div><strong>三观评价尚未填写</strong><span>评分可以暂存，但请在后续补充第一阶段结论。</span></div></div>}

      {isUnlocked ? (
        <section className="analysis-panel" aria-labelledby={`radar-title-${contestant.id}`}>
          <div className="analysis-panel__heading"><div><p><Sparkles size={14} aria-hidden="true" /> DIMENSIONAL PROFILE</p><h3 id={`radar-title-${contestant.id}`}>三维评分雷达</h3></div><span>RANGE 0—10</span></div>
          <ScoreRadarChart scores={contestant.scores} contestantId={contestant.id} />
          {missingScoreLabels.length > 0 && <p className="radar-missing-note"><CircleAlert size={14} aria-hidden="true" /> {missingScoreLabels.join('、')}尚未填写；雷达图仅为保持结构完整而临时按 0 渲染。</p>}
        </section>
      ) : (
        <section className="locked-analysis" aria-labelledby={`locked-title-${contestant.id}`}><div className="locked-analysis__icon"><LockKeyhole size={36} aria-hidden="true" /></div><p>STAGE 02 LOCKED</p><h3 id={`locked-title-${contestant.id}`}>三观筛选未通过，后续维度不再评估</h3><span>本档案不会显示具体评分、综合分或雷达图。</span></section>
      )}

      <div className="modal-notes-grid">
        <section><p className="notes-kicker"><ClipboardList size={14} aria-hidden="true" /> 档案摘要</p><p className="summary-copy">当前数据库档案已录入 {filledScores.length}/3 个评分维度；所有空字段均保持为 null。</p></section>
        <section><p className="notes-kicker"><Check size={14} aria-hidden="true" /> 基础信息</p><ul><li>姓名：{displayName}</li><li>年龄：{displayText(contestant.age)}</li><li>赛季：{displayText(contestant.season)}</li></ul></section>
        <section><p className="notes-kicker"><CircleAlert size={14} aria-hidden="true" /> 数据完整性</p><ul><li>三观：{statusInfo.label}</li><li>综合分：{overallScore === null ? '暂不计算' : overallScore.toFixed(1)}</li></ul></section>
      </div>
    </ModalShell>
  )
}

export default ContestantDetailModal
