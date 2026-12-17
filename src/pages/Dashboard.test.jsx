import { test, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router'
import Dashboard from './Dashboard'
import { apiGet } from '../services/api'

// Fake login and fake API, so the test never calls the real backend
vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { full_name: 'Nelson Mwangi', role: 'landlord' }, token: 'test-token' }),
}))
vi.mock('../services/api', () => ({ apiGet: vi.fn() }))

const summary = {
  month: '2026-12',
  rent_expected: 40000,
  rent_collected: 30000,
  unpaid_tenants: 2,
  amount_owed: 10000,
  units_total: 4,
  units_occupied: 3,
  units_vacant: 1,
  properties_total: 1,
  not_paid: [
    { tenant_id: 1, tenant_name: 'Grace Wanjiru', unit: 'Sunrise · A3', rent: 15000, status: 'Overdue', days_late: 3 },
    { tenant_id: 2, tenant_name: 'Brian Otieno', unit: 'Sunrise · B1', rent: 10000, status: 'Pending', days_late: 0 },
  ],
}

function renderDashboard() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/payments" element={<p>Payments page</p>} />
        <Route path="/properties" element={<p>Properties page</p>} />
      </Routes>
    </MemoryRouter>
  )
}

beforeEach(() => {
  apiGet.mockReset()
})

test('shows loading first, then the summary cards', async () => {
  apiGet.mockResolvedValue(summary)
  renderDashboard()
  expect(screen.getByText('Loading…')).toBeInTheDocument()

  expect(await screen.findByText('KES 30,000')).toBeInTheDocument()
  expect(screen.getByText('75% of KES 40,000')).toBeInTheDocument()
  expect(screen.getByText('3 / 4')).toBeInTheDocument()
  expect(screen.getByText('1 vacant')).toBeInTheDocument()
  expect(apiGet).toHaveBeenCalledWith('/dashboard/summary', 'test-token')
})

test('lists tenants who have not paid, with days late', async () => {
  apiGet.mockResolvedValue(summary)
  renderDashboard()
  expect(await screen.findByText('Grace Wanjiru')).toBeInTheDocument()
  expect(screen.getByText('3 days late')).toBeInTheDocument()
  expect(screen.getByText('Brian Otieno')).toBeInTheDocument()
  expect(screen.getByText('Pending')).toBeInTheDocument()
})

test('says everyone has paid when the list is empty', async () => {
  apiGet.mockResolvedValue({ ...summary, unpaid_tenants: 0, amount_owed: 0, not_paid: [] })
  renderDashboard()
  expect(await screen.findByText(/Everyone has paid this month/)).toBeInTheDocument()
})

test('shows the welcome and setup steps for a new landlord', async () => {
  apiGet.mockResolvedValue({
    ...summary,
    rent_expected: 0,
    rent_collected: 0,
    unpaid_tenants: 0,
    amount_owed: 0,
    units_total: 0,
    units_occupied: 0,
    units_vacant: 0,
    properties_total: 0,
    not_paid: [],
  })
  renderDashboard()
  expect(await screen.findByText('You have no properties yet')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Welcome to PropHub, Nelson' })).toBeInTheDocument()
  expect(screen.getByText('Nothing due yet')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: /Add your first property/ }))
  expect(screen.getByText('Properties page')).toBeInTheDocument()
})

test('Record payment goes to the Payments page', async () => {
  apiGet.mockResolvedValue(summary)
  renderDashboard()
  await screen.findByText('KES 30,000')
  await userEvent.click(screen.getByRole('button', { name: /Record payment/ }))
  expect(screen.getByText('Payments page')).toBeInTheDocument()
})

test('shows an error if the summary fails to load', async () => {
  apiGet.mockRejectedValue(new Error('Network down'))
  renderDashboard()
  expect(await screen.findByRole('alert')).toHaveTextContent('Network down')
})
