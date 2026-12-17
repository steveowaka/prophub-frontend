import { test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MoveOutModal from './MoveOutModal'

const tenant = {
  id: 7,
  full_name: 'John Kiprop',
  property_name: 'Rongai Homes',
  unit_number: '2',
  move_in_date: '2026-01-01',
}

test('modal shows the tenant name', () => {
  render(<MoveOutModal tenant={tenant} onConfirm={vi.fn()} onClose={vi.fn()} />)

  expect(screen.getByText('Move out John Kiprop')).toBeInTheDocument()
  expect(screen.getByText('What happens')).toBeInTheDocument()
})

test('move out button sends the tenant id', async () => {
  const onConfirm = vi.fn()
  render(<MoveOutModal tenant={tenant} onConfirm={onConfirm} onClose={vi.fn()} />)

  await userEvent.click(screen.getByText('Move out'))

  expect(onConfirm).toHaveBeenCalled()
  expect(onConfirm.mock.calls[0][0]).toBe(7)
})

test('empty date shows an error', async () => {
  const onConfirm = vi.fn()
  render(<MoveOutModal tenant={tenant} onConfirm={onConfirm} onClose={vi.fn()} />)

  await userEvent.clear(screen.getByLabelText('Move-out date'))
  await userEvent.click(screen.getByText('Move out'))

  expect(screen.getByText('Move-out date is required')).toBeInTheDocument()
  expect(onConfirm).not.toHaveBeenCalled()
})

test('cancel button closes the modal', async () => {
  const onClose = vi.fn()
  render(<MoveOutModal tenant={tenant} onConfirm={vi.fn()} onClose={onClose} />)

  await userEvent.click(screen.getByText('Cancel'))

  expect(onClose).toHaveBeenCalled()
})
