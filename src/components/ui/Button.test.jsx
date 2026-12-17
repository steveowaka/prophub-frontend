import { test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Button from './Button'

test('shows its text and is a normal button by default', () => {
  render(<Button>Save</Button>)
  const button = screen.getByRole('button', { name: 'Save' })
  expect(button).toHaveAttribute('type', 'button')
})

test('calls onClick when clicked', async () => {
  const handleClick = vi.fn()
  render(<Button onClick={handleClick}>Save</Button>)
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  expect(handleClick).toHaveBeenCalledTimes(1)
})

test('does not call onClick when disabled', async () => {
  const handleClick = vi.fn()
  render(<Button onClick={handleClick} disabled>Save</Button>)
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  expect(handleClick).not.toHaveBeenCalled()
})

test('can be a submit button with the link style', () => {
  render(<Button type="submit" variant="link">Send</Button>)
  expect(screen.getByRole('button', { name: 'Send' })).toHaveAttribute('type', 'submit')
})
