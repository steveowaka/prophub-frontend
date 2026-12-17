import { test, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Card from './Card'

test('shows title, subtitle, actions and content', () => {
  render(
    <Card title="Payment history" subtitle="This month" actions={<button>Export</button>}>
      <p>Card body</p>
    </Card>
  )
  expect(screen.getByRole('heading', { name: 'Payment history' })).toBeInTheDocument()
  expect(screen.getByText('This month')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Export' })).toBeInTheDocument()
  expect(screen.getByText('Card body')).toBeInTheDocument()
})

test('shows only the content when there is no title', () => {
  render(<Card><p>Just content</p></Card>)
  expect(screen.getByText('Just content')).toBeInTheDocument()
  expect(screen.queryByRole('heading')).not.toBeInTheDocument()
})
