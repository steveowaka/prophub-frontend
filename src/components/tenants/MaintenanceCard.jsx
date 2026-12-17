import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { apiGet, apiPost } from '../../services/api'
import StatusBadge from '../ui/StatusBadge'

function formatDate(value) {
    return new Date(value).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    })
}
function formatStatus(status) {
    if (status === 'resolved') return 'Resolved'
    return 'Pending'
}


function MaintenanceCard() {
    const { token } = useAuth()
    const [requests, setRequests] = useState([])
    const [loading, setLoading] = useState(true)
    const [description, setDescription] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [savedMessage, setSavedMessage] = useState('')
    const [reload, setReload] = useState(0)

    useEffect(() => {
        async function loadRequests() {
            try {
                const data = await apiGet('/maintenance/my-requests', token)
                setRequests(data)
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        if (token) {
            loadRequests()
        }
    }, [token, reload])

    function refresh() {
        setLoading(true)
        setError('')
        setReload(reload + 1)
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')
        setSavedMessage('')
        if (description.trim().length < 5) {
            setError('Describe the problem in at least 5 characters')
            return
        }

        setSubmitting(true)
        try {
            const newRequest = await apiPost(
                '/maintenance/',
                { description: description.trim() },
                token
            )
            setRequests([newRequest, ...requests])
            setDescription('')
            setSavedMessage('Request sent to your landlord.')
        } catch (err) {
            setError(err.message)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="rounded-xl border bg-white p-5">
            <h2 className="font-semibold">Maintenance request</h2>

            <form onSubmit={handleSubmit} noValidate className="mt-3 space-y-3">
                <div>
                    <label
                        htmlFor="maintenance-description"
                        className="mb-1 block text-sm text-gray-700"
                    >
                        Describe what needs fixing
                    </label>
                    <textarea
                        id="maintenance-description"
                        rows={3}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="e.g. The kitchen tap is leaking"
                        className="w-full rounded-lg border px-3 py-2 text-sm"
                    />
                </div>

                {error && (
                    <p className="text-sm text-red-600" role="alert">
                        {error}
                    </p>
                )}

                {savedMessage && (
                    <p className="text-sm text-green-700" role="status">
                        {savedMessage}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={submitting || !token}
                    className="rounded-lg bg-blue-950 px-4 py-2 text-sm text-white hover:bg-blue-900 disabled:opacity-50"
                >
                    {submitting ? 'Sending...' : 'Send request'}
                </button>
            </form>

            <div className="mt-5 flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-700">My requests</h3>
                <button
                    type="button"
                    onClick={refresh}
                    className="text-sm text-blue-950 underline underline-offset-2"
                >
                    Refresh
                </button>
            </div>

            {loading && <p className="mt-2 text-sm text-gray-500">Loading requests...</p>}

            {!loading && requests.length === 0 && (
                <p className="mt-2 text-sm text-gray-500">You have not sent any requests yet.</p>
            )}

            <ul className="mt-2 space-y-2">
                {requests.map((request) => (
                    <li key={request.id} className="rounded-lg border p-3 text-sm">
                        <p>{request.description}</p>
                        <div className="mt-1 flex items-center justify-between text-xs text-gray-500">
                            <span>{formatDate(request.created_at)}</span>
                            <StatusBadge
                                status={formatStatus(request.status)}
                                tone={formatStatus(request.status) === 'Resolved' ? 'info' : 'neutral'}
                            />
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default MaintenanceCard