import { test, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Select from './Select'

const options = [
  { value: 'mpesa', label: 'M-Pesa' },
  { value: 'cash', label: 'Cash' },
]

test('shows the placeholder and options, and lets you pick one', async () => {
  render(<Select label="Method" placeholder="Choose a method" options={options} />)
  const select = screen.getByLabelText('Method')
  expect(screen.getByRole('option', { name: 'Choose a method' })).toBeInTheDocument()
  await userEvent.selectOptions(select, 'cash')
  expect(select).toHaveValue('cash')
})

test('shows the hint', () => {
  render(<Select label="Method" hint="How the tenant paid" options={options} />)
  expect(screen.getByText('How the tenant paid')).toBeInTheDocument()
})

test('shows the error and marks the select invalid', () => {
  render(<Select label="Method" error="Pick a method" options={options} />)
  expect(screen.getByText('Pick a method')).toBeInTheDocument()
  expect(screen.getByLabelText('Method')).toHaveAttribute('aria-invalid', 'true')
})
