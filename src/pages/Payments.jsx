import { useState, useEffect, useCallback } from 'react'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import Button from '../components/ui/Button'
import Table from '../components/ui/Table'
import { apiGet, apiPost } from '../services/api'
import { useAuth } from '../context/AuthContext'

const initialForm = {
  tenant: '',
  amount: '',
  date: '',
  method: 'M-Pesa',
  code: '',
  month: new Date().toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  }),
}

const months = []

for (let year = 2026; year <= 2028; year++) {
  for (let month = 0; month < 12; month++) {
    const date = new Date(year, month, 1)

    const label = date.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    })

    months.push({ label, value: label })
  }
}

function formatDate(value) {
  if (!value) return '—'

  return new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function Payments() {
  const { token } = useAuth()

  const [form, setForm] = useState(initialForm)
  const [tenants, setTenants] = useState([])
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Fetch payment history from the backend
  const fetchHistory = useCallback(async () => {
    if (!token) return

    try {
      const data = await apiGet('/payments/', token)
      setHistory(Array.isArray(data) ? data : [])
      setError('')
    } catch (err) {
      setError(err.message || 'Could not load payment history')
    } finally {
      setLoading(false)
    }
  }, [token])

  // Fetch real tenants from the backend
  useEffect(() => {
    if (!token) return

    async function fetchTenants() {
      try {
        const data = await apiGet('/tenants/', token)
        setTenants(Array.isArray(data) ? data : [])
      } catch (err) {
        setError(err.message || 'Could not load tenants')
      }
    }

    fetchTenants()
  }, [token])

  // Load history and automatically refresh every 30 seconds
  useEffect(() => {
    if (!token) return

    fetchHistory()

    const interval = setInterval(() => {
      fetchHistory()
    }, 30000)

    return () => clearInterval(interval)
  }, [token, fetchHistory])

  function handleChange(e) {
    const { name, value } = e.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function handleTenant(e) {
    const tenantId = e.target.value

    const selectedTenant = tenants.find(
      (tenant) => String(tenant.id) === tenantId
    )

    setForm((previous) => ({
      ...previous,
      tenant: tenantId,
      amount: selectedTenant
        ? String(selectedTenant.monthly_rent)
        : '',
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()

    if (!form.tenant || !form.date || !form.month) {
      alert('Please fill in all fields')
      return
    }

    if (
      !Number.isFinite(Number(form.amount)) ||
      Number(form.amount) <= 0 ||
      !Number.isInteger(Number(form.amount))
    ) {
      alert('Enter a valid whole payment amount')
      return
    }

    if (form.method === 'M-Pesa' && !form.code.trim()) {
      alert('Please enter the M-Pesa code')
      return
    }

    setSaving(true)
    setError('')

    try {
      const paymentData = {
        tenant_id: Number(form.tenant),
        amount: Number(form.amount),
        date_paid: form.date,
        method: form.method,
        mpesa_code:
          form.method === 'M-Pesa'
            ? form.code.trim().toUpperCase()
            : null,
        month_paid_for: form.month,
      }

      await apiPost('/payments/', paymentData, token)

      // Immediately fetch the updated history
      await fetchHistory()

      setForm(initialForm)

      alert('Payment recorded successfully!')
    } catch (err) {
      setError(err.message || 'Could not record payment')
    } finally {
      setSaving(false)
    }
  }

  const columns = [
    {
      key: 'tenant',
      header: 'Tenant',
    },
    {
      key: 'unit',
      header: 'Unit',
    },
    {
      key: 'date',
      header: 'Date',
    },
    {
      key: 'method',
      header: 'Method',
    },
    {
      key: 'code',
      header: 'Payment reference',
    },
    {
      key: 'amount',
      header: 'KES',
      align: 'right',
      render: (row) =>
        Number(row.amount).toLocaleString('en-KE'),
    },
  ]

  const historyRows = history.map((payment) => {
    const tenant = tenants.find(
      (item) => item.id === payment.tenant_id
    )

    return {
      id: payment.id,
      tenant: tenant?.full_name || `Tenant #${payment.tenant_id}`,
      unit: tenant
        ? `${tenant.property_name || ''} · ${tenant.unit_number || ''}`
        : '—',
      date: formatDate(payment.date_paid),
      method: payment.method,
      code:
        payment.mpesa_code ||
        payment.paystack_reference ||
        '—',
      amount: payment.amount,
    }
  })

  return (
    <div>
      <PageHeader title="Payments" />

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-[320px_minmax(0,1fr)] items-start gap-6">

        <Card title="Record a payment">
          <form
            onSubmit={handleSubmit}
            className="space-y-3 px-4 pb-4"
          >
            <Select
              label="Tenant"
              name="tenant"
              value={form.tenant}
              onChange={handleTenant}
              options={tenants.map((tenant) => ({
                label: `${tenant.full_name} · ${tenant.property_name || ''} ${tenant.unit_number || ''}`,
                value: String(tenant.id),
              }))}
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Amount (KES)"
                type="number"
                name="amount"
                min="1"
                step="1"
                value={form.amount}
                onChange={handleChange}
                required
              />

              <Input
                label="Date paid"
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <p className="mb-2 text-sm font-medium">
                Payment method
              </p>

              <div className="grid grid-cols-3 gap-2">
                {['M-Pesa', 'Cash', 'Bank'].map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() =>
                      setForm((previous) => ({
                        ...previous,
                        method,
                      }))
                    }
                    className={`rounded-lg border py-2 text-sm ${
                      form.method === method
                        ? 'border-primary bg-info-bg text-primary'
                        : 'border-input-border bg-surface text-text'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            {form.method === 'M-Pesa' && (
              <Input
                label="M-Pesa code"
                name="code"
                placeholder="e.g. SLK4H7TQ2P"
                value={form.code}
                onChange={handleChange}
                required
              />
            )}

            <Select
              label="Month paid for"
              name="month"
              value={form.month}
              onChange={handleChange}
              options={months}
            />

            <Button
              type="submit"
              className="w-full"
              disabled={saving || tenants.length === 0}
            >
              {saving ? 'Saving...' : 'Save payment'}
            </Button>
          </form>
        </Card>

        <Card title="Payment history">
          {loading ? (
            <p className="px-4 py-6 text-sm text-text-muted">
              Loading payment history...
            </p>
          ) : (
            <Table
              columns={columns}
              rows={historyRows}
              getRowKey={(row) => row.id}
              emptyMessage="No payments recorded yet."
            />
          )}

          <p className="px-4 pb-3 text-xs text-text-muted">
            Payment history automatically refreshes every 30 seconds.
          </p>
        </Card>

      </div>
    </div>
  )
}

export default Payments
