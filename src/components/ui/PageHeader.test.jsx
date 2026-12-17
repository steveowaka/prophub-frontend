import { test, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import PageHeader from './PageHeader'

test('shows the title, subtitle and action', () => {
  render(<PageHeader title="Tenants" subtitle="Everyone renting" action={<button>Add tenant</button>} />)
  expect(screen.getByRole('heading', { name: 'Tenants' })).toBeInTheDocument()
  expect(screen.getByText('Everyone renting')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Add tenant' })).toBeInTheDocument()
})

test('works with only a title', () => {
  render(<PageHeader title="Payments" />)
  expect(screen.getByRole('heading', { name: 'Payments' })).toBeInTheDocument()
})
