
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { apiGet, apiPatch } from '../services/api'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Table from '../components/ui/Table'
import Modal from '../components/ui/Modal'
import StatusBadge from '../components/ui/StatusBadge'

const filters = ['All', 'Pending', 'Resolved']

function formatStatus(status) {
    if (status === 'resolved') return 'Resolved'
    return 'Pending'
}

function statusTone(status) {
    return formatStatus(status) === 'Resolved' ? 'info' : 'neutral'
}

function formatDate(date) {
    if (!date) return '—'

    return new Date(date).toLocaleString('en-KE', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
}


function Maintenance() {
    const { token } = useAuth()
    const [requests, setRequests] = useState([])
    const [selectedRequest, setSelectedRequest] = useState(null)
    const [activeFilter, setActiveFilter] = useState('All')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [updatingId, setUpdatingId] = useState(null)
    const [reload, setReload] = useState(0)

    useEffect(() => {
        async function fetchRequests() {
            try {
                const data = await apiGet('/maintenance/', token)
                setRequests(data)
            } catch (err) {
                setError(err.message || 'Failed to load maintenance requests.')
            } finally {
                setLoading(false)
            }
        }

        if (token) {
            fetchRequests()
        }
    }, [token, reload])

    function tryAgain() {
        setLoading(true)
        setError('')
        setReload(reload + 1)
    }

    let filteredRequests = requests
    if (activeFilter !== 'All') {
        filteredRequests = requests.filter(
        (request) => formatStatus(request.status) === activeFilter
        )
    }

    async function handleResolve(request) {
        try {
        setUpdatingId(request.id)
        setError('')
        await apiPatch(
            `/maintenance/${request.id}/resolve`,
            {},
            token
        )
        setRequests((previousRequests) =>
            previousRequests.map((item) =>
            item.id === request.id
                ? { ...item, status: 'resolved' }
                : item
            )
        )

        setSelectedRequest((previous) =>
            previous?.id === request.id
            ? { ...previous, status: 'resolved' }
            : previous
        )
        } catch (err) {
            setError(err.message || 'Could not resolve this request.')
        } finally {
            setUpdatingId(null)
        }
    }

    const columns = [
        {
            key: 'tenant_name',
            header: 'Tenant',
        },
        {
            key: 'property_name',
            header: 'Property',
        },
        {
            key: 'unit_number',
            header: 'Unit',
        },
        {
            key: 'description',
            header: 'Description',
            render: (row) => (
                <span className="block max-w-[220px] truncate">
                {row.description}
                </span>
            ),
        },
        {
            key: 'created_at',
            header: 'Date submitted',
            render: (row) => formatDate(row.created_at),
        },
        {
            key: 'status',
            header: 'Status',
            render: (row) => {
                return (
                <StatusBadge
                    status={formatStatus(row.status)}
                    tone={statusTone(row.status)}
                />
                )
            },
        },
        {
            key: 'actions',
            header: 'Actions',
            render: (row) => (
                <div className="flex gap-2">
                <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setSelectedRequest(row)}
                >
                    View
                </Button>

                {formatStatus(row.status) !== 'Resolved' && (
                    <Button
                    size="sm"
                    onClick={() => handleResolve(row)}
                    disabled={updatingId === row.id}
                    >
                    {updatingId === row.id ? 'Saving...' : 'Resolve'}
                    </Button>
                )}
                </div>
            ),
        },
    ]

    return (
        <div>
            <PageHeader
                title="Maintenance"
                subtitle="View and manage maintenance requests from your tenants."
            />

            {error && (
                <div
                    role="alert"
                    className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                    {error}

                    <button
                        type="button"
                        onClick={tryAgain}
                        className="ml-3 font-semibold underline"
                    >
                        Try again
                    </button>
                </div>
            )}

            <Card
                title="Maintenance requests"
                subtitle={`${requests.length} total requests`}
            >
                {/* Status filters */}
                <div className="flex flex-wrap gap-2 px-4 pb-4">
                    {filters.map((filter) => (
                        <button
                            type="button"
                            key={filter}
                            onClick={() => setActiveFilter(filter)}
                            className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                                activeFilter === filter
                                ? 'border-primary bg-primary text-on-dark'
                                : 'border-input-border bg-surface text-text hover:bg-bg'
                            }`}
                        >
                            {filter}
                        </button>
                    ))}
                </div>

                {/* Loading state */}
                {loading ? (
                <div className="px-4 py-12 text-center text-muted">
                    Loading maintenance requests...
                </div>
                ) : (
                    <Table
                        columns={columns}
                        rows={filteredRequests}
                        getRowKey={(row) => row.id}
                        emptyMessage={
                        activeFilter === 'All'
                            ? 'No maintenance requests yet.'
                            : `No ${activeFilter.toLowerCase()} requests found.`
                        }
                    />
                )}
            </Card>

            {/* Request details modal */}
            <Modal
                open={Boolean(selectedRequest)}
                onClose={() => setSelectedRequest(null)}
                title="Maintenance request details"
                description="Full information about this tenant request."
                footer={
                    <>
                    <Button
                        variant="secondary"
                        onClick={() => setSelectedRequest(null)}
                    >
                        Close
                    </Button>

                    {selectedRequest &&
                    formatStatus(selectedRequest.status) !== 'Resolved' && (
                        <Button
                            onClick={() => handleResolve(selectedRequest)}
                            disabled={updatingId === selectedRequest.id}
                        >
                        {updatingId === selectedRequest.id
                            ? 'Saving...'
                            : 'Mark as Resolved'}
                        </Button>
                    )}
                </>
                }
            >
                {selectedRequest && (
                    <div className="space-y-4 text-sm">
                        <div>
                            <p className="text-muted">Tenant</p>
                            <p className="font-medium">
                                {selectedRequest.tenant_name}
                            </p>
                        </div>

                        <div>
                            <p className="text-muted">Property</p>
                            <p className="font-medium">
                                {selectedRequest.property_name}
                            </p>
                        </div>

                        <div>
                            <p className="text-muted">Unit</p>
                            <p className="font-medium">
                                {selectedRequest.unit_number}
                            </p>
                        </div>

                        <div>
                            <p className="text-muted">Description</p>
                            <p className="rounded-lg bg-bg p-3 leading-relaxed">
                                {selectedRequest.description}
                            </p>
                        </div>

                        <div>
                            <p className="text-muted">Date submitted</p>
                            <p className="font-medium">
                                {formatDate(selectedRequest.created_at)}
                            </p>
                        </div>

                        <div>
                            <p className="text-muted">Status</p>
                            <StatusBadge
                                status={formatStatus(selectedRequest.status)}
                                tone={statusTone(selectedRequest.status)}
                            />
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    )
}

export default Maintenance
