import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function today() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function formatDate(value) {
  return new Date(value + 'T00:00:00').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function MoveOutNoticeCard({ tenant, onUpdated }) {
  const { token } = useAuth()
  const [plannedDate, setPlannedDate] = useState(tenant.planned_move_out || '')
  const [editing, setEditing] = useState(!tenant.planned_move_out)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [savedMessage, setSavedMessage] = useState('')

  const hasNotice = Boolean(tenant.planned_move_out)

  let submitLabel = 'Send move-out notice'
  if (submitting) submitLabel = 'Sending...'
  else if (hasNotice) submitLabel = 'Update date'

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSavedMessage('')

    if (!plannedDate) {
      setError('Choose your planned move-out date')
      return
    }
    if (plannedDate < today()) {
      setError('Planned move-out date cannot be in the past')
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch(`${API_URL}/tenant/move-out`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ planned_move_out: plannedDate }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          typeof data.detail === 'string'
            ? data.detail
            : 'Could not send move-out notice'
        )
      }

      onUpdated(data)
      setPlannedDate(data.planned_move_out || '')
      setEditing(false)
      setSavedMessage('Move-out notice sent to your landlord.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="rounded-xl border bg-white p-5">
      <h2 className="font-semibold">Moving out?</h2>

      {hasNotice && (
        <div className="mt-3 rounded-lg border border-yellow-300 bg-yellow-50 p-3 text-sm text-yellow-900">
          <p className="font-medium">
            Notice submitted for {formatDate(tenant.planned_move_out)}
          </p>
          {tenant.notice_given_on && (
            <p className="mt-1 text-xs text-yellow-800">
              Sent on {formatDate(tenant.notice_given_on)}
            </p>
          )}
        </div>
      )}

      {savedMessage && (
        <p className="mt-2 text-sm text-green-700" role="status">
          {savedMessage}
        </p>
      )}

      {editing ? (
        <form onSubmit={handleSubmit} noValidate className="mt-3 space-y-3">
          <div>
            <label
              htmlFor="planned-move-out"
              className="mb-1 block text-sm text-gray-700"
            >
              Planned move-out date
            </label>
            <input
              id="planned-move-out"
              type="date"
              min={today()}
              value={plannedDate}
              onChange={(e) => setPlannedDate(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={submitting || !token}
              className="rounded-lg bg-blue-950 px-4 py-2 text-sm text-white hover:bg-blue-900 disabled:opacity-50"
            >
              {submitLabel}
            </button>

            {hasNotice && (
              <button
                type="button"
                onClick={() => {
                  setPlannedDate(tenant.planned_move_out)
                  setError('')
                  setEditing(false)
                }}
                className="rounded-lg border px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => {
            setSavedMessage('')
            setEditing(true)
          }}
          className="mt-3 text-sm font-medium text-blue-950 underline underline-offset-2"
        >
          Change planned date
        </button>
      )}
    </div>
  )
}

export default MoveOutNoticeCard