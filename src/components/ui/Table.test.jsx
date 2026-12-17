import { test, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Table from './Table'

const columns = [
  { key: 'name', header: 'Tenant' },
  { key: 'rent', header: 'Rent', align: 'right', render: (row) => `KES ${row.rent}` },
]

test('shows headers and one row per item', () => {
  const rows = [
    { id: 1, name: 'Grace', rent: 15000 },
    { id: 2, name: 'Peter', rent: 18000 },
  ]
  render(<Table columns={columns} rows={rows} />)
  expect(screen.getByText('Tenant')).toBeInTheDocument()
  expect(screen.getByText('Grace')).toBeInTheDocument()
  expect(screen.getByText('KES 18000')).toBeInTheDocument()
  expect(screen.getAllByRole('row')).toHaveLength(3) // header + 2 rows
})

test('shows the empty message when there are no rows', () => {
  render(<Table columns={columns} rows={[]} emptyMessage="No tenants yet" />)
  expect(screen.getByText('No tenants yet')).toBeInTheDocument()
})
