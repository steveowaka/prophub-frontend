import { test, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Input from './Input'

test('links the label to the input so typing works', async () => {
  render(<Input label="Full name" />)
  const input = screen.getByLabelText('Full name')
  await userEvent.type(input, 'Grace')
  expect(input).toHaveValue('Grace')
})

test('shows the hint when there is no error', () => {
  render(<Input label="Phone" hint="e.g. 0712 345 678" />)
  expect(screen.getByText('e.g. 0712 345 678')).toBeInTheDocument()
})

test('shows the error instead of the hint and marks the input invalid', () => {
  render(<Input label="Phone" hint="e.g. 0712 345 678" error="Phone is required" />)
  expect(screen.getByText('Phone is required')).toBeInTheDocument()
  expect(screen.queryByText('e.g. 0712 345 678')).not.toBeInTheDocument()
  expect(screen.getByLabelText('Phone')).toHaveAttribute('aria-invalid', 'true')
})
