import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import Table from '../components/ui/Table'
import StatusBadge from '../components/ui/StatusBadge'
import AddTenantForm from '../components/tenants/AddTenantForm'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function formatDate(value) {
  return new Date(value + 'T00:00:00').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatPhone(phone) {
  return `${phone.slice(0, 4)} ${phone.slice(4, 7)} ${phone.slice(7)}`
}

const thisMonth = new Date().toLocaleDateString('en-US', { month: 'long' })

const columns = [
  { key: 'full_name', header: 'Name' },
  { key: 'phone', header: 'Phone', render: (row) => formatPhone(row.phone) },
  { key: 'unit', header: 'Unit', render: (row) => `${row.property_name.split(' ')[0]} · ${row.unit_number}` },
  { key: 'move_in_date', header: 'Moved in', render: (row) => formatDate(row.move_in_date) },
  {
    key: 'rent_status',
    header: thisMonth,
    render: (row) => <StatusBadge status={row.rent_status === 'Paid' ? 'Paid' : 'Unpaid'} />,
  },
]

