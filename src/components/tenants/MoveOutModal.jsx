import { useState } from 'react'
import Modal from '../ui/Modal'
import Input from '../ui/Input'
import Button from '../ui/Button'

function formatDate(value) {
    return new Date(value + 'T00:00:00').toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    })
}

function endOfThisMonth() {
    const now = new Date()
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    const month = String(lastDay.getMonth() + 1).padStart(2, '0')
    return `${lastDay.getFullYear()}-${month}-${lastDay.getDate()}`
}

function nextMonthName(value) {
    const date = new Date(value + 'T00:00:00')
    const nextMonth = new Date(date.getFullYear(), date.getMonth() + 1, 1)
    return nextMonth.toLocaleDateString('en-US', { month: 'long' })
}

function MoveOutModal({ tenant, onConfirm, onClose }) {
    const [moveOutDate, setMoveOutDate] = useState(tenant.planned_move_out || endOfThisMonth())
    const [error, setError] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const firstName = tenant.full_name.split(' ')[0]

    async function handleConfirm() {
        setError('')
        if (!moveOutDate) {
            setError('Move-out date is required')
        return
        }

        setSubmitting(true)
        try {
            await onConfirm(tenant.id, moveOutDate)
        } catch (err) {
            setError(err.message)
            setSubmitting(false)
        }
    }

    return (
        <Modal
            open={true}
            onClose={onClose}
            title={`Move out ${tenant.full_name}`}
            description={`${tenant.property_name} · ${tenant.unit_number} · moved in ${formatDate(tenant.move_in_date)}`}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose} className="cursor-pointer">
                        Cancel
                    </Button>
                    <Button variant="danger" onClick={handleConfirm} disabled={submitting} className="cursor-pointer">
                        {submitting ? 'Moving out...' : 'Move out'}
                    </Button>
                </>
            }
        >   


            {tenant.planned_move_out && (
                <div className="mb-3 rounded-lg border border-yellow-300 bg-yellow-50 p-3 text-sm text-yellow-900">
                    <p className="font-medium">
                        Tenant requested move-out on {formatDate(tenant.planned_move_out)}
                    </p>
                    {tenant.notice_given_on && (
                        <p className="mt-0.5 text-xs text-yellow-800">
                            Notice sent on {formatDate(tenant.notice_given_on)}
                        </p>
                    )}
                </div>
            )}
            <Input
                label="Move-out date"
                type="date"
                min={tenant.move_in_date}
                value={moveOutDate}
                onChange={(e) => setMoveOutDate(e.target.value)}
                error={error}
            />

            {moveOutDate && (
                <div className="rounded-lg bg-neutral-bg p-4 text-sm">
                    <p className="mb-2 font-medium">What happens</p>
                    <ul className="list-disc space-y-1 pl-5 text-muted">
                        <li>
                            Unit {tenant.unit_number} at {tenant.property_name} becomes Vacant after {formatDate(moveOutDate)}.
                        </li>
                        <li>
                            {firstName} stops appearing on the unpaid list from {nextMonthName(moveOutDate)}.
                        </li>
                        <li>{firstName}&apos;s past payments stay in the payment history.</li>
                    </ul>
                </div>
            )}
        </Modal>
   )
}

export default MoveOutModal