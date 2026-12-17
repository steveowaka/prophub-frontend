import { Routes, Route } from 'react-router'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Register from './pages/Register'
import Payments from './pages/Payments'
import Properties from './pages/Properties'
import Tenants from './pages/Tenants'
import AppLayout from './layouts/AppLayout'
import ProtectedRoute from './components/ProtectedRoutes'
import Maintenance from './pages/Maintenance'

function App() {

  return (
    <Routes>

      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Register />} />
       <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/properties" element={<Properties />} />
          <Route path="/tenants" element={<Tenants />} />
          <Route path="/maintenance" element={<Maintenance />} />
        </Route>
      </Route>

      <Route path="*" element={<h1>Page not found</h1>} />
    </Routes>
  )
}

export default App
