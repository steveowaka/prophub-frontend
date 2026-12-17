import { Routes, Route, Navigate, Outlet } from 'react-router'
import { useAuth } from './context/AuthContext'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Register from './pages/Register'
import Payments from './pages/Payments'
import Properties from './pages/Properties'
import Tenants from './pages/Tenants'
import Maintenance from './pages/Maintenance'
import MyHome from './pages/MyHome'
import TenantHome from './pages/TenantHome'
import AppLayout from './layouts/AppLayout'
import ProtectedRoute from './components/ProtectedRoutes'

function TenantOnly() {
  const { user, loading } = useAuth()

  if (loading) return null

  if (user?.role !== 'tenant') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

function LandlordOnly() {
  const { user, loading } = useAuth()

  if (loading) return null

  if (user?.role === 'tenant') {
    return <Navigate to="/tenant-access" replace />
  }

  return <Outlet />
}

function App() {
  return (
    <Routes>

      <Route
        path="/tenant-access"
        element={
          <div className="p-8 text-center">
            <h1>Tenant portal unavailable</h1>
            <p>The tenant portal is unavailable in this version.</p>
          </div>
        }
      />

      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Register />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<TenantOnly />}>
          <Route path="/my-home" element={<MyHome />} />
          <Route element={<AppLayout />}>
            <Route path="/home" element={<TenantHome />} />
          </Route>
        </Route>

        <Route element={<LandlordOnly />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/properties" element={<Properties />} />
            <Route path="/tenants" element={<Tenants />} />
            <Route path="/maintenance" element={<Maintenance />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<h1>Page not found</h1>} />
    </Routes>
  )
}

export default App
