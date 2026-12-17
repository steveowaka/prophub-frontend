import { useEffect, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { apiGet, apiPost } from '../services/api'

function money(value) {
  return `KES ${Number(value || 0).toLocaleString('en-KE')}`
}

function formatDate(value) {
  if (!value) return '—'

  return new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function TenantHome() {
  const { token, user, loading: authLoading } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  const [tenancy, setTenancy] = useState(null)
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [paying, setPaying] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const reference =
    searchParams.get('reference') || searchParams.get('trxref')

  useEffect(() => {
    if (authLoading || !token || user?.role !== 'tenant') return

    let active = true

    async function loadPage() {
      setLoading(true)
      setError('')

      try {
        const [tenancyData, paymentData] = await Promise.all([
          apiGet('/tenant/me', token),
          apiGet('/tenant/payments', token),
        ])

        if (active) {
          setTenancy(tenancyData)
          setPayments(Array.isArray(paymentData) ? paymentData : [])
        }
      } catch (err) {
        if (active) setError(err.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadPage()

    return () => {
      active = false
    }
  }, [authLoading, token, user])

  // Paystack returns the transaction reference to this page.
  // The backend independently verifies the transaction with Paystack.
  useEffect(() => {
    if (!reference || !token || user?.role !== 'tenant') return

    let active = true

    async function verifyPayment() {
      setVerifying(true)
      setError('')
      setMessage('Verifying your payment with Paystack...')

      try {
        await apiPost(
          '/payments/paystack/verify',
          { reference },
          token,
        )

        const [tenancyData, paymentData] = await Promise.all([
          apiGet('/tenant/me', token),
          apiGet('/tenant/payments', token),
        ])

        if (active) {
          setTenancy(tenancyData)
          setPayments(Array.isArray(paymentData) ? paymentData : [])
          setMessage('Payment verified successfully. Your history has been updated.')
          setSearchParams({}, { replace: true })
        }
      } catch (err) {
        if (active) {
          setMessage('')
          setError(`Payment verification: ${err.message}`)
        }
      } finally {
        if (active) setVerifying(false)
      }
    }

    verifyPayment()

    return () => {
      active = false
    }
  }, [reference, token, user, setSearchParams])

  async function handlePayRent() {
    setPaying(true)
    setError('')
    setMessage('')

    try {
      const checkout = await apiPost(
        '/payments/paystack/checkout',
        {},
        token,
      )

      if (!checkout.authorization_url) {
        throw new Error('Paystack did not provide a checkout link.')
      }

      window.location.assign(checkout.authorization_url)
    } catch (err) {
      setError(err.message)
      setPaying(false)
    }
  }

  if (authLoading) {
    return <div className="p-6 text-sm text-muted">Loading your account...</div>
  }

  if (user?.role !== 'tenant') {
    return <Navigate to="/" replace />
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">My Home</h1>
        <p className="mt-1 text-sm text-muted">
          Your tenancy and rent payment information.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
          {error}
        </div>
      )}

      {message && (
        <div role="status" className="rounded-lg border border-border bg-surface p-3 text-sm">
          {message}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted">Loading your tenancy...</p>
      ) : tenancy ? (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <section className="rounded-xl border border-border bg-surface p-5">
              <p className="text-sm text-muted">Monthly rent</p>
              <p className="mt-2 text-2xl font-semibold">
                {money(tenancy.monthly_rent)}
              </p>
              <p className="mt-3 text-sm text-muted">
                Due day: {tenancy.rent_due_day || 5} of each month
              </p>
            </section>

            <section className="rounded-xl border border-border bg-surface p-5">
              <p className="text-sm text-muted">Rent status</p>
              <p className="mt-2 text-2xl font-semibold">
                {tenancy.rent_status || 'Pending'}
              </p>
              <p className="mt-3 text-sm text-muted">
                Your current rent status
              </p>
            </section>
          </div>

          <section className="rounded-xl border border-border bg-surface p-5">
            <h2 className="text-lg font-semibold">My tenancy</h2>
            <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <p><span className="text-muted">Name:</span> {tenancy.full_name}</p>
              <p><span className="text-muted">Email:</span> {tenancy.email || '—'}</p>
              <p><span className="text-muted">Property:</span> {tenancy.property_name}</p>
              <p><span className="text-muted">Location:</span> {tenancy.property_location || '—'}</p>
              <p><span className="text-muted">Unit:</span> {tenancy.unit_number}</p>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Pay rent</h2>
                <p className="mt-1 text-sm text-muted">
                  Pay securely through Paystack.
                </p>
              </div>

              <button
                type="button"
                onClick={handlePayRent}
                disabled={paying || verifying || tenancy.rent_status === 'Paid'}
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {paying ? 'Opening checkout...' :
                  tenancy.rent_status === 'Paid' ? 'Rent paid' : 'Pay rent'}
              </button>
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="border-b border-border p-5">
              <h2 className="text-lg font-semibold">Payment history</h2>
              <p className="mt-1 text-sm text-muted">
                Your recorded rent payments.
              </p>
            </div>

            {payments.length === 0 ? (
              <p className="p-5 text-sm text-muted">
                No payments have been recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-surface-secondary text-muted">
                    <tr>
                      <th className="px-5 py-3 font-medium">Date</th>
                      <th className="px-5 py-3 font-medium">For month</th>
                      <th className="px-5 py-3 font-medium">Method</th>
                      <th className="px-5 py-3 font-medium">Reference</th>
                      <th className="px-5 py-3 text-right font-medium">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((payment) => (
                      <tr key={payment.id} className="border-t border-border">
                        <td className="px-5 py-3">{formatDate(payment.date_paid)}</td>
                        <td className="px-5 py-3">{payment.month_paid_for}</td>
                        <td className="px-5 py-3">{payment.method}</td>
                        <td className="px-5 py-3">
                          {payment.paystack_reference || payment.mpesa_code || '—'}
                        </td>
                        <td className="px-5 py-3 text-right font-medium">
                          {money(payment.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : (
        <p className="text-sm text-muted">
          Your tenancy information could not be loaded.
        </p>
      )}

      {verifying && (
        <p className="text-sm text-muted">Please wait while your payment is verified...</p>
      )}
    </div>
  )
}

export default TenantHome
