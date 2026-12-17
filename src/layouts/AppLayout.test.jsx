import { test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router'
import AppLayout from './AppLayout'

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { full_name: 'Nelson Mwangi', role: 'landlord' }, logout: vi.fn() }),
}))

function renderLayout() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<p>Page content</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  )
}

test('shows the sidebar and the current page', () => {
  renderLayout()
  expect(screen.getByRole('link', { name: 'Dashboard' })).toBeInTheDocument()
  expect(screen.getByText('Page content')).toBeInTheDocument()
})

test('opens the menu on small screens and closes it via the overlay', async () => {
  const { container } = renderLayout()
  await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))
  const overlay = container.querySelector('.bg-navy-900\\/50')
  expect(overlay).toBeInTheDocument()
  await userEvent.click(overlay)
  expect(container.querySelector('.bg-navy-900\\/50')).not.toBeInTheDocument()
})
