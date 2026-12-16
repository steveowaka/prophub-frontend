import { useState } from 'react'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import Button from '../components/ui/Button'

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

// Available payment months
const months = []

for (let year = 2026; year <= 2028; year++) {
  for (let month = 0; month < 12; month++) {
    const date = new Date(year, month, 1)

    const value = date.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    })

    months.push({
      label: value,
      value,
    })
  }
}

function Payments() {
  const [form, setForm] = useState(initialForm)

  // Update form fields
  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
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
      alert('Please enter the M-Pesa transaction code')
      return
    }

    setForm(initialForm)

    alert('Payment recorded successfully!')
  }

  return (
    <div>
      <PageHeader title="Payments" />

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">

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
              options={Object.entries(tenants).map(([name, tenant]) => ({
                label: `${name} · ${tenant.unit}`,
                value: name,
              }))}
              required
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
              <p className="mb-2 text-sm font-medium">
                Payment method
              </p>

              <div className="grid grid-cols-3 gap-2">
                {['M-Pesa', 'Cash', 'Bank'].map((method) => (
                  <button
                    key={method}
                    type="button"
                    aria-pressed={form.method === method}
                    onClick={() => setForm({ ...form, method, code: '' })}
                    className={`rounded-lg border py-2 text-sm transition ${
                      form.method === method
                        ? 'border-primary bg-info-bg text-primary'
                        : 'border-input-border bg-surface text-text hover:bg-bg'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            {form.method === 'M-Pesa' && (
              <Input
                label="M-Pesa transaction code"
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
              required
            />

            <Button type="submit" className="w-full">
              Save payment
            </Button>

          </form>
        </Card>

      </div>
    </div>
  )
}

export default Payments
