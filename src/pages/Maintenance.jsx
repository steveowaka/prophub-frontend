import { Wrench } from 'lucide-react'
import MaintenanceTable from '../components/maintenance/MaintenanceTable'

function Maintenance() {
  // Virginia will connect the maintenance data and functionality.
  const requests = []

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-primary">
            <Wrench size={20} />
            <span className="text-sm font-medium">Tenant portal</span>
          </div>

          <h1 className="font-heading text-2xl font-semibold">
            Maintenance
          </h1>

          <p className="mt-2 text-sm text-muted">
            View and manage maintenance requests submitted by your tenants.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface p-5">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-lg bg-info-bg text-primary">
            <Wrench size={21} />
          </div>

          <div>
            <h2 className="font-medium">Maintenance requests</h2>
            <p className="mt-1 text-sm text-muted">
              Keep track of reported property issues and their progress.
            </p>
          </div>
        </div>
      </div>

      <MaintenanceTable requests={requests} />
    </div>
  )
}

export default Maintenance
