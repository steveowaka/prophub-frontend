import { useState } from 'react'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import Button from '../components/ui/Button'
import Table from '../components/ui/Table'

const tenants = {
  'Grace Wanjiru': { unit: 'Sunrise · A3', rent: 15000 },
  'Daniel Hassan': { unit: 'Sunrise · B1', rent: 15000 },
  'Amina Otieno': { unit: 'Ruaka · 2B', rent: 18000 },
  'Brian Mwangi': { unit: 'Rongai · 4', rent: 10000 },
  'Fatima Noor': { unit: 'Rongai · 6', rent: 10000 },
}
const initialForm = {
  tenant: 'Grace Wanjiru',
  amount: '15000',
  date: '',
  method: 'M-Pesa',
  code: '',
  month: 'December 2026',
}

const months = []

for (let year = 2026; year <= 2028; year++) {
  for (let month = 0; month < 12; month++) {
    const date = new Date(year, month, 1)

    months.push({
      label: date.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      }),
      value: date.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      }),
    })
  }
}

const initialHistory = [
  { id: 1, tenant: 'Peter Kamau', unit: 'Sunrise · A1', date: '12 Dec 2026', method: 'M-Pesa', code: 'SLK4H7TQ2P', amount: 15000 },
  { id: 2, tenant: 'Maryam Abdi', unit: 'Ruaka · 1A', date: '11 Dec 2026', method: 'M-Pesa', code: 'SLJ9B2RX7K', amount: 18000 },
  { id: 3, tenant: 'Kevin Kiptoo', unit: 'Rongai · 2', date: '10 Dec 2026', method: 'Cash', code: '—', amount: 10000 },
  { id: 4, tenant: 'Lucy Wambui', unit: 'Sunrise · A2', date: '9 Dec 2026', method: 'Bank', code: '—', amount: 15000 },
  { id: 5, tenant: 'Yusuf Ali', unit: 'Ruaka · 3A', date: '5 Dec 2026', method: 'M-Pesa', code: 'SLD2W8NM4C', amount: 18000 },
  { id: 6, tenant: 'Esther Chebet', unit: 'Rongai · 1', date: '3 Dec 2026', method: 'M-Pesa', code: 'SLC7P1HV9Q', amount: 10000 },
]
const columns = [
  { key: 'tenant', header: 'Tenant' },
  { key: 'unit', header: 'Unit' },
  { key: 'date', header: 'Date' },
  { key: 'method', header: 'Method' },
  { key: 'code', header: 'M-Pesa code' },
  {
    key: 'amount',
    header: 'KES',
    align: 'right',
    render: (row) => row.amount.toLocaleString('en-KE'),
  },
]

function Payments() {
  const [form, setForm] = useState(initialForm)
  const [history, setHistory] = useState(initialHistory)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function handleTenant(e) {
    const name = e.target.value

    setForm({
      ...form,
      tenant: name,
      amount: tenants[name] ? String(tenants[name].rent) : '',
    })
  }

  function handleSubmit(e) {
    e.preventDefault()

    if (!form.tenant || !form.date || !form.month) {
      alert('Please fill in all fields')
      return
    }

    if (!Number.isFinite(Number(form.amount)) || Number(form.amount) <= 0) {
      alert('Enter a valid payment amount')
      return
    }

    if (form.method === 'M-Pesa' && !form.code.trim()) {
      alert('Please enter the M-Pesa code')
      return
    }

    const newPayment = {
      id: Date.now(),
      tenant: form.tenant,
      unit: tenants[form.tenant].unit,
      date: new Date(form.date + 'T00:00:00').toLocaleDateString(
        'en-GB',
        { day: 'numeric', month: 'short', year: 'numeric' }
      ),
      method: form.method,
      code: form.method === 'M-Pesa' ? form.code.trim().toUpperCase() : '—',
      amount: Number(form.amount),
    }

    setHistory([newPayment, ...history])
    setForm(initialForm)

    alert('Payment recorded successfully!')
  }

  return (
    <div>
      <PageHeader title="Payments" />

      <div className="grid grid-cols-[320px_minmax(0,1fr)] items-start gap-6">

        <Card title="Record a payment">
          <form onSubmit={handleSubmit} className="space-y-3 px-4 pb-4">

            <Select
              label="Tenant"
              name="tenant"
              value={form.tenant}
              onChange={handleTenant}
              options={Object.entries(tenants).map(([name, tenant]) => ({
                label: `${name} · ${tenant.unit}`,
                value: name,
              }))}
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Amount (KES)"
                type="number"
                name="amount"
                min="1"
                step="0.01"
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
              <p className="mb-2 text-sm font-medium">Payment method</p>

              <div className="grid grid-cols-3 gap-2">
                {['M-Pesa', 'Cash', 'Bank'].map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setForm({ ...form, method })}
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

            <Button type="submit" className="w-full">
              Save payment
            </Button>

          </form>
        </Card>

        <Card title="Payment history">
          <Table
            columns={columns}
            rows={history}
            getRowKey={(row) => row.id}
            emptyMessage="No payments recorded yet."
          />
        </Card>

      </div>
    </div>
  )
}

export default Payments