import { test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Tenants from './Tenants'

vi.mock('../context/AuthContext', () => ({
    useAuth: () => ({ token: 'test-token' }),
}))

const tenants = [
    {
        id: 1,
        full_name: 'Peter Kamau',
        phone: '0712345678',
        move_in_date: '2025-02-01',
        move_out_date: null,
        planned_move_out: '2027-01-31',
        property_name: 'Sunrise Apartments',
        unit_number: 'A1',
        rent_status: 'Paid',
    },
]

function fakeFetch() {
    return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(tenants),
    })
}

test('shows the tenants in the table', async () => {
    vi.stubGlobal('fetch', vi.fn(fakeFetch))
    render(<Tenants />)

    expect(await screen.findByText('Peter Kamau')).toBeInTheDocument()
    expect(screen.getByText('0712 345 678')).toBeInTheDocument()
    expect(screen.getByText('Sunrise · A1')).toBeInTheDocument()
    expect(screen.getByText('Paid')).toBeInTheDocument()
})

test('shows the moving out badge', async () => {
    vi.stubGlobal('fetch', vi.fn(fakeFetch))
    render(<Tenants />)

    expect(await screen.findByText('Moving out 31 Jan 2027')).toBeInTheDocument()
})

test('add tenant button opens the form', async () => {
    vi.stubGlobal('fetch', vi.fn(fakeFetch))
    render(<Tenants />)

    await userEvent.click(screen.getByText('Add tenant'))

    expect(screen.getByText('Add a tenant')).toBeInTheDocument()
})

test('move out link opens the modal', async () => {
    vi.stubGlobal('fetch', vi.fn(fakeFetch))
    render(<Tenants />)

    await screen.findByText('Peter Kamau')
    await userEvent.click(screen.getByText('Move out'))

    expect(screen.getByText('Move out Peter Kamau')).toBeInTheDocument()
})

test('shows an error when loading fails', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: false })))
    render(<Tenants />)

    expect(await screen.findByRole('alert')).toBeInTheDocument()
})

test('confirming move out closes the modal', async () => {
    vi.stubGlobal('fetch', vi.fn(fakeFetch))
    render(<Tenants />)

    await screen.findByText('Peter Kamau')
    await userEvent.click(screen.getByText('Move out'))
    const buttons = screen.getAllByText('Move out')
    await userEvent.click(buttons[1])

    expect(screen.queryByText('Move out Peter Kamau')).not.toBeInTheDocument()
})
