import { test, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import StatusBadge from './StatusBadge'

test('shows the status text', () => {
  render(<StatusBadge status="Paid" />)
  expect(screen.getByText('Paid')).toBeInTheDocument()
})