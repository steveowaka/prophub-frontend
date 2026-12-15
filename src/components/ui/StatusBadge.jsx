const styles = {
  Paid: 'bg-info-bg text-info-text',
  Pending: 'bg-neutral-bg text-neutral-text',
  Overdue: 'bg-late-bg text-late-text',
  Unpaid: 'bg-late-bg text-late-text',
}

const fallback = 'bg-neutral-bg text-neutral-text'

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[13px] font-medium ${styles[status] ?? fallback}`}>
      {status}
    </span>
  )
}

export default StatusBadge