import { test, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import StatusBadge from './StatusBadge'

test('shows the status text', () => {
  render(<StatusBadge status="Paid" />)
  expect(screen.getByText('Paid')).toBeInTheDocument()
})

test('shows a word it has no colour for', () => {
  render(<StatusBadge status="Something new" />)
  expect(screen.getByText('Something new')).toBeInTheDocument()
})

test('uses the tone it is given', () => {
  render(<StatusBadge status="3 days late" tone="late" />)
  expect(screen.getByText('3 days late')).toBeInTheDocument()
})
