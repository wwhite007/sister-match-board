function ScoreBar({ label, value, icon: Icon, accent = 'blue' }) {
  const isMissing = value === null || value === undefined
  const numericValue = isMissing ? 0 : Number(value)
  const percentage = Math.max(0, Math.min(numericValue * 10, 100))

  return (
    <div className={`score-bar score-bar--${accent} ${isMissing ? 'is-missing' : ''}`} aria-label={isMissing ? `${label}未填写` : `${label} ${numericValue.toFixed(1)} 分，满分 10 分`}>
      <div className="score-bar__topline">
        <span>{Icon && <Icon size={14} aria-hidden="true" />}{label}</span>
        <strong>{isMissing ? '未填写' : numericValue.toFixed(1)}</strong>
      </div>
      <div className="score-bar__track" aria-hidden="true">
        <span style={{ width: `${percentage}%` }} />
      </div>
    </div>
  )
}

export default ScoreBar
