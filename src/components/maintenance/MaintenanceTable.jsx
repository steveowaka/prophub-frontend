function formatDate(date) {
  if (!date) return '—'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return '—'

  return parsedDate.toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function StatusBadge({ status }) {
  const styles = {
    pending: 'bg-amber-50 text-amber-700',
    'in progress': 'bg-blue-50 text-blue-700',
    resolved: 'bg-green-50 text-green-700',
  }

  const normalizedStatus = (status || 'Pending').toLowerCase()

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
        styles[normalizedStatus] || 'bg-neutral-100 text-neutral-700'
      }`}
    >
      {status || 'Pending'}
    </span>
  )
}

function MaintenanceTable({ requests = [], onViewRequest }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-surface">
      <table className="w-full min-w-[850px] text-left">
        <thead className="border-b border-border bg-neutral-50">
          <tr>
            <th className="px-5 py-4 text-xs font-semibold text-muted">TENANT</th>
            <th className="px-5 py-4 text-xs font-semibold text-muted">PROPERTY / UNIT</th>
            <th className="px-5 py-4 text-xs font-semibold text-muted">ISSUE</th>
            <th className="px-5 py-4 text-xs font-semibold text-muted">DATE SUBMITTED</th>
            <th className="px-5 py-4 text-xs font-semibold text-muted">STATUS</th>
            <th className="px-5 py-4 text-xs font-semibold text-muted">ACTION</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-border">
          {requests.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-5 py-12 text-center">
                <p className="text-sm font-medium text-neutral-700">
                  No maintenance requests yet
                </p>
                <p className="mt-1 text-sm text-muted">
                  Tenant maintenance requests will appear here.
                </p>
              </td>
            </tr>
          ) : (
            requests.map((request) => (
              <tr key={request.id} className="hover:bg-neutral-50">
                <td className="px-5 py-4 text-sm font-medium">
                  {request.tenant_name || '—'}
                </td>

                <td className="px-5 py-4 text-sm">
                  <p>{request.property_name || '—'}</p>
                  <p className="mt-1 text-xs text-muted">
                    Unit {request.unit_number || '—'}
                  </p>
                </td>

                <td className="max-w-[220px] px-5 py-4 text-sm">
                  <p className="truncate">
                    {request.description || '—'}
                  </p>
              </td>

                <td className="px-5 py-4 text-sm text-muted">
                  {formatDate(request.created_at)}
                </td>

                <td className="px-5 py-4">
                  <StatusBadge status={request.status} />
                </td>

                <td className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => onViewRequest?.(request)}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    View details
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

export default MaintenanceTable
