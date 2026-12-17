import { Routes, Route, Navigate, Outlet } from 'react-router'
import { useAuth } from './context/AuthContext'
import Dashboard from './pages/Dashboard'
import MyHome from './pages/MyHome'
import Login from './pages/Login'
import Register from './pages/Register'
import Payments from './pages/Payments'
import Properties from './pages/Properties'
import Tenants from './pages/Tenants'
import Maintenance from './pages/Maintenance'
import TenantHome from './pages/TenantHome'
import AppLayout from './layouts/AppLayout'
import ProtectedRoute from './components/ProtectedRoutes'
import Maintenance from './pages/Maintenance'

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
    return <Navigate to="/my-home" replace />
  }

  return <Outlet />
}

function App() {
  return (
    <Routes>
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
