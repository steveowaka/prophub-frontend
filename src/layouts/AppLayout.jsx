import { Outlet } from 'react-router'
import Sidebar from '../components/Sidebar'

function AppLayout() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 px-11 py-9">
        <Outlet />
      </main>
    </div>
  )
}

export default AppLayout