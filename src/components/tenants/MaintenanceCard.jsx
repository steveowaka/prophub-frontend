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