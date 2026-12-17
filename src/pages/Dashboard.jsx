import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Building2, Plus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { apiGet } from '../services/api'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import PageHeader from '../components/ui/PageHeader'
import StatusBadge from '../components/ui/StatusBadge'
import Table from '../components/ui/Table'

function formatKes(amount) {
  return amount.toLocaleString('en-KE')
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function StatCard({ label, value, note, highlight = false }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <p className="text-[13px] text-muted">{label}</p>
      <p className={`mt-1 font-heading text-[30px] leading-tight font-medium ${highlight ? 'text-late-text' : ''}`}>
        {value}
      </p>
      {note && <p className="mt-1 text-[13px] text-muted">{note}</p>}
    </div>
  )
}

const setupSteps = [
  { title: 'Add a property', where: 'Properties screen' },
  { title: 'Add its units, with their rent', where: 'Properties screen' },
  { title: 'Add tenants into vacant units', where: 'Tenants screen' },
  { title: 'Record rent as it comes in', where: 'Payments screen' },
]

function EmptyState() {
  const navigate = useNavigate()

  return (
    <Card className="grid gap-8 p-6 md:grid-cols-2">
      <div>
        <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-info-bg text-primary">
          <Building2 size={20} />
        </div>
        <h2 className="font-heading text-[19px] font-medium">You have no properties yet</h2>
        <p className="mt-2 text-sm text-muted">
          Add your first property, then its units and tenants. Once you record payments, this page shows who has
          paid rent this month.
        </p>
        <Button className="mt-5" onClick={() => navigate('/properties')}>
          <Plus size={18} /> Add your first property
        </Button>
      </div>

      <ol className="flex flex-col gap-4">
        {setupSteps.map((step, index) => (
          <li key={step.title} className="flex gap-3">
            <span
              className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                index === 0 ? 'bg-primary text-on-dark' : 'bg-neutral-bg text-neutral-text'
              }`}
            >
              {index + 1}
            </span>
            <div>
              <p className="text-sm font-medium">{step.title}</p>
              <p className="text-[13px] text-muted">{step.where}</p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  )
}

const notPaidColumns = [
  { key: 'tenant_name', header: 'Tenant' },
  { key: 'unit', header: 'Unit' },
  { key: 'rent', header: 'Rent (KES)', align: 'right', render: (row) => formatKes(row.rent) },
  {
    key: 'status',
    header: 'Status',
    render: (row) =>
      row.days_late > 0 ? (
        <StatusBadge status={`${row.days_late} ${row.days_late === 1 ? 'day' : 'days'} late`} tone="late" />
      ) : (
        <StatusBadge status={row.status} />
      ),
  },
]

function Dashboard() {
  const { user, token } = useAuth()
  const navigate = useNavigate()
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    apiGet('/dashboard/summary', token)
      .then(setSummary)
      .catch((err) => setError(err.message))
  }, [token])

  const firstName = user?.full_name?.split(' ')[0] ?? ''
  const isNewLandlord = summary?.properties_total === 0

  return (
    <div>
      <PageHeader
        title={isNewLandlord ? `Welcome to PropHub, ${firstName}` : `${greeting()}, ${firstName}`}
        action={
          <Button onClick={() => navigate('/payments')}>
            <Plus size={18} /> Record payment
          </Button>
        }
      />

      {error && (
        <p role="alert" className="rounded-lg bg-late-bg px-4 py-3 text-sm text-late-text">
          Couldn&apos;t load the dashboard: {error}
        </p>
      )}

      {!summary && !error && <p className="text-muted">Loading…</p>}

      {summary && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Rent collected"
              value={`KES ${formatKes(summary.rent_collected)}`}
              note={
                summary.rent_expected > 0
                  ? `${Math.round((summary.rent_collected / summary.rent_expected) * 100)}% of KES ${formatKes(summary.rent_expected)}`
                  : 'Nothing due yet'
              }
            />
            <StatCard
              label="Unpaid tenants"
              value={summary.unpaid_tenants}
              note={`KES ${formatKes(summary.amount_owed)} owed`}
              highlight={summary.unpaid_tenants > 0}
            />
            <StatCard
              label="Units"
              value={`${summary.units_occupied} / ${summary.units_total}`}
              note={`${summary.units_vacant} vacant`}
            />
            <StatCard label="Properties" value={summary.properties_total} />
          </div>

          {isNewLandlord ? (
            <EmptyState />
          ) : (
            <Card
              title="Not paid this month"
              actions={
                <Link to="/tenants" className="text-sm font-medium text-primary underline underline-offset-2">
                  View all tenants
                </Link>
              }
            >
              <Table
                columns={notPaidColumns}
                rows={summary.not_paid}
                getRowKey={(row) => row.tenant_id}
                emptyMessage="Everyone has paid this month "
              />
            </Card>
          )}
        </div>
      )}
    </div>
  )
}

export default Dashboard
