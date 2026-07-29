function ScoreBar({ label, value, icon: Icon, accent = 'blue' }) {
  const percentage = Math.max(0, Math.min(value * 10, 100))

  return (
    <div className={`score-bar score-bar--${accent}`} aria-label={`${label} ${value.toFixed(1)} 分，满分 10 分`}>
      <div className="score-bar__topline">
        <span>{Icon && <Icon size={14} aria-hidden="true" />}{label}</span>
        <strong>{value.toFixed(1)}</strong>
      </div>
      <div className="score-bar__track" aria-hidden="true">
        <span style={{ width: `${percentage}%` }} />
      </div>
    </div>
  )
}

export default ScoreBar
