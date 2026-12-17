import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { apiGet, apiPost } from '../services/api'
import RentBanner from '../components/tenants/RentBanner'
import PayRentButton from '../components/tenants/PayRentButton'
import MoveOutNoticeCard from '../components/tenants/MoveOutNoticeCard'
import MaintenanceCard from '../components/tenants/MaintenanceCard'

function MyHome() {
  const { user, token, logout } = useAuth()
  const [tenant, setTenant] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [paymentMessage, setPaymentMessage] = useState('')

  // After paying, Paystack sends the tenant back here with ?reference=...
  const [searchParams, setSearchParams] = useSearchParams()
  const reference = searchParams.get('reference') || searchParams.get('trxref')

  useEffect(() => {
    if (!token) {
      return
    }

    apiGet('/tenant/me', token)
      .then(setTenant)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [token])

  // Ask the backend to check the payment with Paystack and save it
  useEffect(() => {
    if (!token || !reference) {
      return
    }

    async function confirmPayment() {
      try {
        await apiPost('/payments/paystack/verify', { reference }, token)
        const freshTenant = await apiGet('/tenant/me', token)
        setTenant(freshTenant)
        setPaymentMessage('Payment received. Thank you!')
      } catch (err) {
        setPaymentMessage(`We could not confirm your payment: ${err.message}`)
      }

      // Remove ?reference=... from the address bar
      setSearchParams({}, { replace: true })
    }

    confirmPayment()
  }, [token, reference, setSearchParams])

  if (loading) {
    return <p className="p-6">Loading your home...</p>
  }

  if (error) {
    return (
      <div className="p-6">
        <p className="text-red-600">{error}</p>
        <button
          type="button"
          onClick={logout}
          className="mt-3 cursor-pointer text-sm underline"
        >
          Log out
        </button>
      </div>
    )
  }

  if (!tenant) {
    return (
      <div className="p-6">
        <p>No tenancy information found.</p>
        <button
          type="button"
          onClick={logout}
          className="mt-3 cursor-pointer text-sm underline"
        >
          Log out
        </button>
      </div>
    )
  }

  const paid = tenant.rent_status?.toLowerCase() === 'paid'
  const month = new Date().toLocaleDateString('en-KE', {
    month: 'long',
  })

  const amount = Number(tenant.monthly_rent).toLocaleString('en-KE')
  const displayName = tenant.full_name || user?.full_name || 'User'
  const initial = displayName.charAt(0).toUpperCase()
  const firstName = tenant.full_name?.split(' ')[0] || user?.full_name || 'Tenant'

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="hidden w-60 shrink-0 flex-col bg-navy-900 px-4.5 py-7 text-on-dark md:sticky md:top-0 md:flex md:h-screen">
        <h2 className="mb-8 px-1.5 font-heading text-[22px] font-medium text-on-dark">
          PropHub
        </h2>

        <p className="flex h-11 items-center rounded-lg bg-navy-700 px-4 text-[15px] text-on-dark">
          My Home
        </p>

        <div className="mt-auto flex items-center gap-3 rounded-xl bg-navy-800 p-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-on-dark-muted font-semibold text-navy-900">
            {initial}
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-medium text-on-dark">
              {displayName}
            </span>
            <span className="text-xs text-on-dark-muted">
              Tenant · {tenant.unit_number}
            </span>
            <button
              type="button"
              onClick={logout}
              className="cursor-pointer text-left text-[13px] text-on-dark-muted underline hover:text-on-dark"
            >
              Log out
            </button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-6">
        <div className="mb-4 flex items-center justify-between md:hidden">
          <span className="font-heading text-lg font-medium text-navy-900">PropHub</span>
          <button
            type="button"
            onClick={logout}
            className="cursor-pointer text-sm underline"
          >
            Log out
          </button>
        </div>

        <h1 className="text-2xl font-bold">
          Welcome home, {firstName}
        </h1>

        <p className="mb-4 text-sm text-gray-500">
          {tenant.property_name} · Unit {tenant.unit_number} · Monthly rent KES {amount}
        </p>

        {paymentMessage && (
          <p className="mb-4 rounded-lg border bg-white p-3 text-sm">
            {paymentMessage}
          </p>
        )}

        <RentBanner tenant={tenant} paid={paid} month={month} />

        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-xl border bg-white p-5">
            <p className="text-xs uppercase text-gray-500">
              {month} rent
            </p>

            <p className="my-2 text-3xl font-bold">
              KES {amount}
            </p>

            <span
              className={`mb-3 inline-block rounded px-2 py-1 text-xs ${
                paid
                  ? 'bg-green-100 text-green-700'
                  : 'bg-yellow-100 text-yellow-700'
              }`}
            >
              {paid ? 'Paid' : 'Pending'}
            </span>

            <PayRentButton paid={paid} />
          </div>

          <MaintenanceCard />

          <MoveOutNoticeCard tenant={tenant} onUpdated={setTenant} />
        </div>
      </main>
    </div>
  )
}

export default MyHome