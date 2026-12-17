import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { apiGet } from '../services/api'
import RentBanner from '../components/tenants/RentBanner'
import PayRentButton from '../components/tenants/PayRentButton'

function MyHome() {
  const { user, token } = useAuth()
  const [tenant, setTenant] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) {
      setError('Please log in to view your tenancy.')
      setLoading(false)
      return
    }

    apiGet('/tenant/me', token)
      .then(setTenant)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [token])

  if (loading) {
    return <p className="p-6">Loading your home...</p>
  }

  if (error) {
    return <p className="p-6 text-red-600">{error}</p>
  }

  if (!tenant) {
    return <p className="p-6">No tenancy information found.</p>
  }

  const paid = tenant.rent_status?.toLowerCase() === 'paid'
  const month = new Date().toLocaleDateString('en-KE', {
    month: 'long',
  })

  const amount = Number(tenant.monthly_rent).toLocaleString('en-KE')
  const firstName = tenant.full_name?.split(' ')[0] || user?.full_name || 'Tenant'

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="hidden w-56 flex-col bg-blue-950 p-4 text-white md:flex">
        <h2 className="mb-6 text-lg font-bold">PropHub</h2>

        <p className="rounded-lg bg-blue-900 p-2">My Home</p>

        <div className="mt-auto text-sm">
          <p>{tenant.full_name}</p>
          <p className="text-gray-300">
            Tenant · {tenant.unit_number}
          </p>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-6">
        <h1 className="text-2xl font-bold">
          Welcome home, {firstName}
        </h1>

        <p className="mb-4 text-sm text-gray-500">
          {tenant.property_name} · Unit {tenant.unit_number} · Monthly rent KES {amount}
        </p>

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

          <div className="rounded-xl border bg-white p-5">
            <h2 className="font-semibold">Maintenance request</h2>
            <p className="mt-2 text-sm text-gray-500">
              Your maintenance requests will appear here.
            </p>
          </div>

          <div className="rounded-xl border bg-white p-5">
            <h2 className="font-semibold">Moving out?</h2>
            <p className="mt-2 text-sm text-gray-500">
              Your move-out notice information will appear here.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

export default MyHome
