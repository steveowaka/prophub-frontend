import { test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AddTenantForm from './AddTenantForm'

const units = [{ value: '4', label: 'Sunrise · A4' }]

test('form shows the fields', () => {
  render(<AddTenantForm vacantUnits={units} onSave={vi.fn()} onCancel={vi.fn()} />)

  expect(screen.getByLabelText('Full name')).toBeInTheDocument()
  expect(screen.getByLabelText('Phone number')).toBeInTheDocument()
  expect(screen.getByLabelText('Email address')).toBeInTheDocument()
  expect(screen.getByLabelText('ID number')).toBeInTheDocument()
})

test('empty form shows errors', async () => {
  const onSave = vi.fn()
  render(<AddTenantForm vacantUnits={units} onSave={onSave} onCancel={vi.fn()} />)

  await userEvent.click(screen.getByText('Save tenant'))

  expect(screen.getByText('Full name is required')).toBeInTheDocument()
  expect(onSave).not.toHaveBeenCalled()
})

test('saves a tenant', async () => {
  const onSave = vi.fn()
  render(<AddTenantForm vacantUnits={units} onSave={onSave} onCancel={vi.fn()} />)

  await userEvent.type(screen.getByLabelText('Full name'), 'Jane Muthoni')
  await userEvent.type(screen.getByLabelText('Phone number'), '0711222333')
  await userEvent.type(screen.getByLabelText('Email address'), 'jane@example.com')
  await userEvent.type(screen.getByLabelText('ID number'), '33445566')
  await userEvent.selectOptions(screen.getByLabelText('Vacant unit'), '4')
  await userEvent.click(screen.getByText('Save tenant'))

  expect(onSave).toHaveBeenCalled()
})

test('cancel button works', async () => {
  const onCancel = vi.fn()
  render(<AddTenantForm vacantUnits={units} onSave={vi.fn()} onCancel={onCancel} />)

  await userEvent.click(screen.getByText('Cancel'))

  expect(onCancel).toHaveBeenCalled()
})
