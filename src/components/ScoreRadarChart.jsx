import { useMemo, useState } from 'react'
import { Landmark, Sparkles, Zap } from 'lucide-react'

const metrics = [
  { key: 'appearance', label: '颜值', angle: -90, icon: Sparkles, accent: 'blue' },
  { key: 'familyBackground', label: '家境', angle: 30, icon: Landmark, accent: 'purple' },
  { key: 'capability', label: '能力', angle: 150, icon: Zap, accent: 'cyan' },
]

const center = { x: 220, y: 166 }
const radius = 116
const polarPoint = (angle, distance) => {
  const radians = (angle * Math.PI) / 180
  return { x: center.x + Math.cos(radians) * distance, y: center.y + Math.sin(radians) * distance }
}
const toPointString = (points) => points.map(({ x, y }) => `${x},${y}`).join(' ')
const scoreForRendering = (value) => (value === null || value === undefined ? 0 : Number(value))

function ScoreRadarChart({ scores, contestantId }) {
  const [activeMetric, setActiveMetric] = useState(null)
  const gridLayers = useMemo(() => [2, 4, 6, 8, 10].map((level) => ({ level, points: metrics.map((metric) => polarPoint(metric.angle, radius * (level / 10))) })), [])
  const dataPoints = metrics.map((metric) => polarPoint(metric.angle, radius * (scoreForRendering(scores[metric.key]) / 10)))
  const gradientId = `radar-gradient-${contestantId}`
  const glowId = `radar-glow-${contestantId}`
  const ariaScores = metrics.map((metric) => `${metric.label} ${scores[metric.key] === null ? '未填写' : `${scores[metric.key]} 分`}`).join('，')

  return (
    <div className="radar-layout">
      <div className="radar-visual">
        <div className="radar-orbit" aria-hidden="true" />
        <svg className="radar-chart" viewBox="0 0 440 332" role="img" aria-label={`三维评分雷达图：${ariaScores}`}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="var(--accent-blue)" stopOpacity="0.7" /><stop offset="50%" stopColor="var(--accent-purple)" stopOpacity="0.48" /><stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity="0.68" /></linearGradient>
            <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          </defs>
          {gridLayers.map(({ level, points }) => <g key={level}><polygon className={`radar-grid ${level === 10 ? 'radar-grid--outer' : ''}`} points={toPointString(points)} /><text className="radar-scale-label" x={center.x + 7} y={center.y - radius * (level / 10) + 11}>{level}</text></g>)}
          {metrics.map((metric) => { const endpoint = polarPoint(metric.angle, radius); return <line className={`radar-axis ${activeMetric === metric.key ? 'is-active' : ''}`} key={metric.key} x1={center.x} y1={center.y} x2={endpoint.x} y2={endpoint.y} /> })}
          <polygon key={contestantId} className="radar-data-shape" points={toPointString(dataPoints)} fill={`url(#${gradientId})`} filter={`url(#${glowId})`} />
          {metrics.map((metric, index) => { const point = dataPoints[index]; const hitPoint = polarPoint(metric.angle, radius * 0.84); return <g key={metric.key}><circle className={`radar-dot ${activeMetric === metric.key ? 'is-active' : ''} ${scores[metric.key] === null ? 'is-missing' : ''}`} cx={point.x} cy={point.y} r={activeMetric === metric.key ? 6 : 4} /><circle className="radar-hit-area" cx={hitPoint.x} cy={hitPoint.y} r="36" onMouseEnter={() => setActiveMetric(metric.key)} onMouseLeave={() => setActiveMetric(null)} /></g> })}
          <text className={`radar-axis-label ${activeMetric === 'appearance' ? 'is-active' : ''}`} x="220" y="22" textAnchor="middle">颜值</text>
          <text className={`radar-axis-label ${activeMetric === 'familyBackground' ? 'is-active' : ''}`} x="371" y="264" textAnchor="middle">家境</text>
          <text className={`radar-axis-label ${activeMetric === 'capability' ? 'is-active' : ''}`} x="69" y="264" textAnchor="middle">能力</text>
        </svg>
        <div className="radar-core-label" aria-hidden="true"><span>3D</span><small>SCAN</small></div>
      </div>
      <div className="radar-score-list" aria-label="三维数字评分">
        {metrics.map(({ key, label, icon: Icon, accent }) => {
          const isMissing = scores[key] === null || scores[key] === undefined
          return <button className={`radar-score-block radar-score-block--${accent} ${activeMetric === key ? 'is-active' : ''} ${isMissing ? 'is-missing' : ''}`} type="button" key={key} onMouseEnter={() => setActiveMetric(key)} onMouseLeave={() => setActiveMetric(null)} onFocus={() => setActiveMetric(key)} onBlur={() => setActiveMetric(null)} aria-label={isMissing ? `${label}未填写，图中临时按零渲染` : `${label} ${Number(scores[key]).toFixed(1)} 分`}><span><Icon size={16} aria-hidden="true" /> {label}</span><strong>{isMissing ? '未填写' : Number(scores[key]).toFixed(1)}</strong><small>{isMissing ? '图中按 0 渲染' : '/ 10'}</small></button>
        })}
      </div>
    </div>
  )
}

export default ScoreRadarChart
