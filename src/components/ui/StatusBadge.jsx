const tones = {
  info: 'bg-info-bg text-info-text',
  late: 'bg-late-bg text-late-text',
  neutral: 'bg-neutral-bg text-neutral-text',
}

// Which colour each status word gets (must match what the API sends)
const toneForStatus = {
  Paid: 'info',
  Occupied: 'info',
  Unpaid: 'late',
  Overdue: 'late',
  Pending: 'neutral',
  'In Progress': 'late',
  Resolved: 'info',
  Vacant: 'neutral',
}

function StatusBadge({ status, tone }) {
  const chosenTone = tone ?? toneForStatus[status] ?? 'neutral'
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[13px] font-medium whitespace-nowrap ${tones[chosenTone]}`}>
      {status}
    </span>
  )
}

export default StatusBadge
