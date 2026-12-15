import { useState } from 'react'
import { Outlet } from 'react-router'
import { Home, Menu } from 'lucide-react'
import Sidebar from '../components/Sidebar'

function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="flex min-h-screen">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      {/* Dark overlay behind the menu on small screens */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-30 bg-navy-900/50 md:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar, only on small screens */}
        <header className="flex h-14 items-center gap-3 bg-navy-900 px-4 text-on-dark md:hidden">
          <button onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <Menu size={24} />
          </button>
          <div className="flex size-8 items-center justify-center rounded-lg bg-sky text-navy-900">
            <Home size={18} />
          </div>
          <span className="font-heading text-lg font-medium">PropHub</span>
        </header>

        <main className="flex-1 px-4 py-6 md:px-11 md:py-9">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppLayout