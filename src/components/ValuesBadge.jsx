import { Check, CircleAlert, ShieldX } from 'lucide-react'
import { getValuesStatus } from '../utils/values.js'

const icons = {
  match: Check,
  partial: CircleAlert,
  mismatch: ShieldX,
}

function ValuesBadge({ status, compact = false }) {
  const statusInfo = getValuesStatus(status)
  const Icon = icons[status] ?? ShieldX

  return (
    <span className={`values-badge values-badge--${status} ${compact ? 'is-compact' : ''}`}>
      <Icon size={compact ? 13 : 15} aria-hidden="true" />
      {statusInfo.label}
    </span>
  )
}

export default ValuesBadge
