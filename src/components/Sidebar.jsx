import { NavLink } from 'react-router'
import { Home, LayoutDashboard, Building2, Users, CreditCard, Wrench } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const landlordLinks = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/properties', label: 'Properties', icon: Building2 },
  { to: '/tenants', label: 'Tenants', icon: Users },
  { to: '/payments', label: 'Payments', icon: CreditCard },
  { to: '/maintenance', label: 'Maintenance', icon: Wrench },
]

const tenantLinks = [
  { to: '/my-home', label: 'My home', icon: Home },
]

function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth()

  const isTenant = user?.role === 'tenant'
  const links = isTenant ? tenantLinks : landlordLinks
  const displayName = user?.full_name || 'User'
  const initial = displayName.charAt(0).toUpperCase()
  const roleLabel = isTenant ? 'Tenant' : 'Landlord'

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex h-screen w-60 shrink-0 flex-col bg-navy-900 px-4.5 py-7 transition-transform md:sticky md:top-0 md:translate-x-0 ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      {/* Logo */}
      <div className="mb-8 flex items-center gap-2.5 px-1.5">
        <div className="flex size-9 items-center justify-center rounded-lg bg-sky text-navy-900">
          <Home size={20} />
        </div>
        <span className="font-heading text-[22px] font-medium text-on-dark">PropHub</span>
      </div>

      {/* Menu */}
      <nav className="flex flex-col gap-1">
        {links.map((link) => {
          const Icon = link.icon
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex h-11 items-center gap-3 rounded-lg px-4 text-[15px] transition-colors ${
                  isActive
                    ? 'bg-navy-700 text-on-dark'
                    : 'text-on-dark-muted hover:bg-navy-800 hover:text-on-dark'
                }`
              }
            >
              <Icon size={20} />
              {link.label}
            </NavLink>
          )
        })}
      </nav>

      {/* Logged-in user profile & logout */}
      <div className="mt-auto flex items-center gap-3 rounded-xl bg-navy-800 p-3">
        <div className="flex size-9 items-center justify-center rounded-full bg-on-dark-muted font-semibold text-navy-900">
          {initial}
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium text-on-dark">{displayName}</span>
          <span className="text-xs text-on-dark-muted">{roleLabel}</span>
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
  )
}

export default Sidebar