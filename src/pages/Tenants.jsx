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
import MoveOutModal from '../components/tenants/MoveOutModal'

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
  {
    key: 'full_name',
    header: 'Name',
    render: (row) => (
      <div className="flex flex-col items-start gap-1">
        <span>{row.full_name}</span>
        {row.planned_move_out && !row.move_out_date && (
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={`Moving out ${formatDate(row.planned_move_out)}`} tone="late" />
            {row.notice_given_on && (
              <span className="text-xs text-muted">
                Notice given {formatDate(row.notice_given_on)}
              </span>
            )}
          </div>
        )}
      </div>
    ),
  },
  { key: 'phone', header: 'Phone', render: (row) => formatPhone(row.phone) },
  { key: 'unit', header: 'Unit', render: (row) => `${row.property_name.split(' ')[0]} · ${row.unit_number}` },
  { key: 'move_in_date', header: 'Moved in', render: (row) => formatDate(row.move_in_date) },
  {
    key: 'rent_status',
    header: thisMonth,
    render: (row) => <StatusBadge status={row.rent_status === 'Paid' ? 'Paid' : 'Unpaid'} />,
  },
]

function Tenants() {
  const { token } = useAuth()

  const [tenants, setTenants] = useState([])
  const [vacantUnits, setVacantUnits] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0) 
  const [movingOut, setMovingOut] = useState(null)

  // Load the tenants. 
  useEffect(() => {
    async function loadTenants() {
      try {
        const res = await fetch(`${API_URL}/tenants/?search=${encodeURIComponent(search)}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!res.ok) throw new Error('Could not load tenants')
        setTenants(await res.json())
      } catch (err) {
        setError(err.message)
      }
    }
    loadTenants()
  }, [search, token, reload])

  // Load the vacant units for the dropdown
  useEffect(() => {
    async function loadVacantUnits() {
      try {
        const headers = { Authorization: `Bearer ${token}` }
        const unitsRes = await fetch(`${API_URL}/units/vacant`, { headers })
        const propertiesRes = await fetch(`${API_URL}/properties/`, { headers })
        if (!unitsRes.ok || !propertiesRes.ok) throw new Error('Could not load vacant units')

        const units = await unitsRes.json()
        const properties = await propertiesRes.json()

        const options = units.map((unit) => {
          const property = properties.find((p) => p.id === unit.property_id)
          return {
            value: String(unit.id),
            label: `${property.name} · ${unit.unit_number} · KES ${unit.monthly_rent.toLocaleString('en-KE')}`,
          }
        })
        setVacantUnits(options)
      } catch (err) {
        setError(err.message)
      }
    }
    loadVacantUnits()
  }, [token, reload])

  async function handleAddTenant(tenantData) {
    const res = await fetch(`${API_URL}/tenants/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(tenantData),
    })
    const data = await res.json()
    if (!res.ok) {
      throw new Error(typeof data.detail === 'string' ? data.detail : 'Please check the details and try again')
    }

    setShowForm(false)
    setReload(reload + 1)
  }

  async function handleMoveOut(tenantId, moveOutDate) {
    const res = await fetch(`${API_URL}/tenants/${tenantId}/move-out`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ move_out_date: moveOutDate }),
    })
    const data = await res.json()
    if (!res.ok) {
      throw new Error(typeof data.detail === 'string' ? data.detail : 'Could not move out this tenant')
    }

    setMovingOut(null)
    setReload(reload + 1)
  }

  const moveOutColumn = {
    key: 'move_out',
    header: '',
    align: 'right',
    render: (row) =>
      row.move_out_date ? (
        <span className="text-[13px] text-muted">Leaving {formatDate(row.move_out_date)}</span>
      ) : (
        <Button variant="link" onClick={() => setMovingOut(row)} className="cursor-pointer">
          Move out
        </Button>
      ),
  }  

   return (
    <div>
      <PageHeader
        title="Tenants"
        action={
          <Button onClick={() => setShowForm(true)} className="cursor-pointer">
            <Plus size={18} />
            Add tenant
          </Button>
        }
      />

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger"
        >
          {error}
        </div>
      )}

      <div
        className={`grid grid-cols-[minmax(0,1fr)] items-start gap-6 ${showForm ? 'xl:grid-cols-[minmax(0,1fr)_300px]' : ''}`}
      >
        <Card>
          <div className="p-4">
            <Input
              type="search"
              placeholder="Search by name or unit"
              aria-label="Search tenants"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Table
            columns={[...columns, moveOutColumn]}
            rows={tenants}
            getRowKey={(row) => row.id}
            emptyMessage={search ? 'No tenants match your search.' : 'No tenants yet. Click "Add tenant" to add one.'}
          />
        </Card>

        {}
        {showForm && (
          <div className="order-first xl:order-none">
            <AddTenantForm vacantUnits={vacantUnits} onSave={handleAddTenant} onCancel={() => setShowForm(false)} />
          </div>
        )}
      </div>

      {movingOut && (
        <MoveOutModal tenant={movingOut} onConfirm={handleMoveOut} onClose={() => setMovingOut(null)} />
      )}
    </div>
  )
}

export default Tenants
