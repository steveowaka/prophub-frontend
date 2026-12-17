import { test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Modal from './Modal'

test('shows nothing when closed', () => {
  render(<Modal open={false} onClose={() => {}} title="Add property" />)
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('shows title, description, content and footer when open', () => {
  render(
    <Modal open onClose={() => {}} title="Add property" description="A building you rent out" footer={<button>Save</button>}>
      <p>Form goes here</p>
    </Modal>
  )
  expect(screen.getByRole('dialog')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Add property' })).toBeInTheDocument()
  expect(screen.getByText('A building you rent out')).toBeInTheDocument()
  expect(screen.getByText('Form goes here')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
})

test('closes when Escape is pressed', async () => {
  const onClose = vi.fn()
  render(<Modal open onClose={onClose} title="Add property" />)
  await userEvent.keyboard('{Escape}')
  expect(onClose).toHaveBeenCalledTimes(1)
})

test('closes when the grey background is clicked, but not the box itself', async () => {
  const onClose = vi.fn()
  render(<Modal open onClose={onClose} title="Add property" />)
  await userEvent.click(screen.getByRole('dialog'))
  expect(onClose).not.toHaveBeenCalled()
  await userEvent.click(screen.getByRole('dialog').parentElement)
  expect(onClose).toHaveBeenCalledTimes(1)
})
