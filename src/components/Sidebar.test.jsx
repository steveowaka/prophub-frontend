import { test, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import Sidebar from './Sidebar'
import { useAuth } from '../context/AuthContext'

// Pretend to be logged in, without calling the real backend
vi.mock('../context/AuthContext', () => ({ useAuth: vi.fn() }))

const logout = vi.fn()

beforeEach(() => {
  logout.mockClear()
})

function renderSidebar() {
  return render(
    <MemoryRouter>
      <Sidebar open onClose={() => {}} />
    </MemoryRouter>
  )
}

test('shows the landlord menu and the landlord name', () => {
  useAuth.mockReturnValue({ user: { full_name: 'Nelson Mwangi', role: 'landlord' }, logout })
  renderSidebar()
  for (const label of ['Dashboard', 'Properties', 'Tenants', 'Payments', 'Maintenance']) {
    expect(screen.getByRole('link', { name: label })).toBeInTheDocument()
  }
  expect(screen.getByText('Nelson Mwangi')).toBeInTheDocument()
  expect(screen.getByText('Landlord')).toBeInTheDocument()
})

test('shows only My home for a tenant', () => {
  useAuth.mockReturnValue({ user: { full_name: 'Grace Wanjiru', role: 'tenant' }, logout })
  renderSidebar()
  expect(screen.getByRole('link', { name: 'My home' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Properties' })).not.toBeInTheDocument()
  expect(screen.getByText('Tenant')).toBeInTheDocument()
})

test('logs out when Log out is clicked', async () => {
  useAuth.mockReturnValue({ user: { full_name: 'Nelson Mwangi', role: 'landlord' }, logout })
  renderSidebar()
  await userEvent.click(screen.getByRole('button', { name: 'Log out' }))
  expect(logout).toHaveBeenCalledTimes(1)
})
