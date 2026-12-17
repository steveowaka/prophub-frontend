import { useState } from 'react'
import Card from '../ui/Card'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Button from '../ui/Button'

function today() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

const initialForm = {
  fullName: '',
  phone: '',
  email: '',
  idNumber: '',
  unitId: '',
  moveInDate: today(),
}

function AddTenantForm({ vacantUnits, onSave, onCancel }) {
  const [form, setForm] = useState(initialForm)
  const [fieldErrors, setFieldErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function validate() {
    const errors = {}
    const phone = form.phone.replace(/\s/g, '')

    if (form.fullName.trim().length < 2) {
      errors.fullName = 'Full name is required'
    }
    if (!/^0[17]\d{8}$/.test(phone)) {
      errors.phone = 'Enter a phone number like 0712 345 678'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Enter the email the tenant will sign up with'
    }
    if (!/^\d{6,10}$/.test(form.idNumber.trim())) {
      errors.idNumber = 'Enter a valid national ID number'
    }
    if (!form.unitId) {
      errors.unitId = 'Choose a vacant unit'
    }
    if (!form.moveInDate) {
      errors.moveInDate = 'Move-in date is required'
    }
    return errors
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setServerError('')

    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    try {
      await onSave({
        full_name: form.fullName.trim(),
        phone: form.phone.replace(/\s/g, ''),
        email: form.email.trim().toLowerCase(),
        id_number: form.idNumber.trim(),
        unit_id: Number(form.unitId),
        move_in_date: form.moveInDate,
      })
      setForm(initialForm)
    } catch (err) {
      setServerError(err.message || 'Could not save tenant')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card title="Add a tenant">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 px-4 pb-4">
        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger"
          >
            {serverError}
          </div>
        )}

        <Input
          label="Full name"
          name="fullName"
          placeholder="e.g. Jane Muthoni"
          value={form.fullName}
          onChange={handleChange}
          error={fieldErrors.fullName}
        />

        <Input
          label="Phone number"
          type="tel"
          name="phone"
          placeholder="07XX XXX XXX"
          value={form.phone}
          onChange={handleChange}
          error={fieldErrors.phone}
        />

        <Input
          label="Email address"
          type="email"
          name="email"
          placeholder="e.g. jane@example.com"
          hint="The tenant signs up with this email to see their home and rent"
          value={form.email}
          onChange={handleChange}
          error={fieldErrors.email}
        />

        <Input
          label="ID number"
          name="idNumber"
          inputMode="numeric"
          placeholder="National ID"
          value={form.idNumber}
          onChange={handleChange}
          error={fieldErrors.idNumber}
        />

        <Select
          label="Vacant unit"
          name="unitId"
          value={form.unitId}
          onChange={handleChange}
          placeholder={vacantUnits.length ? 'Choose a unit' : 'No vacant units'}
          options={vacantUnits}
          error={fieldErrors.unitId}
        />

        <Input
          label="Move-in date"
          type="date"
          name="moveInDate"
          value={form.moveInDate}
          onChange={handleChange}
          error={fieldErrors.moveInDate}
        />

        <p className="rounded-lg bg-neutral-bg px-3.5 py-2.5 text-[13px] text-muted">
          Rent is the unit&apos;s monthly rent, due on the 5th of every month.
        </p>

        <div className="flex gap-3">
          <Button type="submit" disabled={submitting} className="cursor-pointer">
            {submitting ? 'Saving...' : 'Save tenant'}
          </Button>
          <Button variant="secondary" onClick={onCancel} className="cursor-pointer">
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  )
}

export default AddTenantForm