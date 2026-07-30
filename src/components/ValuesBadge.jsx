import { Check, CircleAlert, CircleDashed, ShieldX } from 'lucide-react'
import { getValuesStatus } from '../utils/values.js'

const icons = {
  match: Check,
  partial: CircleAlert,
  mismatch: ShieldX,
  unfilled: CircleDashed,
}

function ValuesBadge({ status, compact = false }) {
  const statusKey = status || 'unfilled'
  const statusInfo = getValuesStatus(statusKey)
  const Icon = icons[statusKey] ?? CircleDashed

  return (
    <span className={`values-badge values-badge--${statusKey} ${compact ? 'is-compact' : ''}`}>
      <Icon size={compact ? 13 : 15} aria-hidden="true" />
      {statusInfo.label}
    </span>
  )
}

export default ValuesBadge
