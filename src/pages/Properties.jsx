import { useEffect, useState } from 'react'
import { Plus, Building2, MapPin, Pencil } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { apiGet, apiPost, apiPut } from '../services/api'
import Card from '../components/ui/Card'
import Table from '../components/ui/Table'
import StatusBadge from '../components/ui/StatusBadge'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'

function Properties() {
  const { token } = useAuth()

  const [properties, setProperties] = useState([])
  const [units, setUnits] = useState([])
  const [tenants, setTenants] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [modalType, setModalType] = useState('')
  const [selectedProperty, setSelectedProperty] = useState(null)
  const [selectedUnit, setSelectedUnit] = useState(null)

  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    location: '',
    unit_number: '',
    monthly_rent: '',
  })

  useEffect(() => {
    async function loadData() {
      try {
        const [propertyData, unitData, tenantData] = await Promise.all([
          apiGet('/properties/', token),
          apiGet('/units/', token),
          apiGet('/tenants/', token),
        ])
        setProperties(propertyData)
        setUnits(unitData)
        setTenants(tenantData)
        setError('')
      } catch (err) {
        setError(err.message || 'Failed to load properties.')
      } finally {
        setLoading(false)
      }
    }
    if (token) {
      loadData()
    }
  }, [token])

  function closeModal() {
    if (saving) return

    setModalType('')
    setSelectedProperty(null)
    setSelectedUnit(null)
    setFormError('')

    setFormData({
      name: '',
      location: '',
      unit_number: '',
      monthly_rent: '',
    })
  }

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Open Add Property form
  function openAddProperty() {
    setFormData({
      name: '',
      location: '',
      unit_number: '',
      monthly_rent: '',
    })

    setFormError('')
    setModalType('add-property')
  }

  // Open Edit Property form
  function openEditProperty(property) {
    setSelectedProperty(property)

    setFormData({
      name: property.name,
      location: property.location,
      unit_number: '',
      monthly_rent: '',
    })

    setFormError('')
    setModalType('edit-property')
  }

  // Open Add Unit form
  function openAddUnit(property) {
    setSelectedProperty(property)

    setFormData({
      name: '',
      location: '',
      unit_number: '',
      monthly_rent: '',
    })

    setFormError('')
    setModalType('add-unit')
  }

  // Open Edit Unit form
  function openEditUnit(unit) {
    setSelectedUnit(unit)

    setFormData({
      name: '',
      location: '',
      unit_number: unit.unit_number,
      monthly_rent: String(unit.monthly_rent),
    })

    setFormError('')
    setModalType('edit-unit')
  }

  // Save form
  async function handleSubmit(event) {
    event.preventDefault()

    try {
      setSaving(true)
      setFormError('')

      if (modalType === 'add-property') {
        const newProperty = await apiPost(
          '/properties/',
          {
            name: formData.name.trim(),
            location: formData.location.trim(),
          },
          token
        )

        setProperties((previous) => [...previous, newProperty])
      }

      if (modalType === 'edit-property') {
        const updatedProperty = await apiPut(
          `/properties/${selectedProperty.id}`,
          {
            name: formData.name.trim(),
            location: formData.location.trim(),
          },
          token
        )

        setProperties((previous) =>
          previous.map((property) =>
            property.id === updatedProperty.id
              ? updatedProperty
              : property
          )
        )
      }

      if (modalType === 'add-unit') {
        const newUnit = await apiPost(
          '/units/',
          {
            unit_number: formData.unit_number.trim(),
            monthly_rent: Number(formData.monthly_rent),
            property_id: selectedProperty.id,
          },
          token
        )

        setUnits((previous) => [...previous, newUnit])
      }

      if (modalType === 'edit-unit') {
        const updatedUnit = await apiPut(
          `/units/${selectedUnit.id}`,
          {
            unit_number: formData.unit_number.trim(),
            monthly_rent: Number(formData.monthly_rent),
          },
          token
        )

        setUnits((previous) =>
          previous.map((unit) =>
            unit.id === updatedUnit.id ? updatedUnit : unit
          )
        )
      }

      setModalType('')
      setSelectedProperty(null)
      setSelectedUnit(null)

      setFormData({
        name: '',
        location: '',
        unit_number: '',
        monthly_rent: '',
      })
    } catch (err) {
      setFormError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  // Units table columns
  const columns = [
    {
      key: 'unit_number',
      header: 'Unit',
    },
    {
      key: 'tenant',
      header: 'Tenant',
    },
    {
      key: 'monthly_rent',
      header: 'Monthly Rent',
      render: (row) =>
        `KSh ${Number(row.monthly_rent).toLocaleString()}`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <button
          type="button"
          onClick={() => openEditUnit(row)}
          className="text-muted hover:text-primary"
          aria-label={`Edit unit ${row.unit_number}`}
        >
          <Pencil size={17} />
        </button>
      ),
    },
  ]

  if (loading) {
    return <p className="text-muted">Loading properties...</p>
  }

  if (error) {
    return <p className="text-danger">{error}</p>
  }

  const modalTitles = {
    'add-property': 'Add Property',
    'edit-property': 'Edit Property',
    'add-unit': 'Add Unit',
    'edit-unit': 'Edit Unit',
  }

  return (
    <div className="space-y-7">

      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-semibold">
            Properties
          </h1>

          <p className="mt-1 text-sm text-muted">
            Manage your properties and their units.
          </p>
        </div>

        <Button onClick={openAddProperty}>
          <Plus size={18} />
          Add Property
        </Button>
      </div>

      {/* Properties list */}
      {properties.length === 0 ? (
        <Card className="p-8 text-center">
          <Building2 size={36} className="mx-auto text-muted" />

          <h2 className="mt-3 font-semibold">
            No properties yet
          </h2>

          <p className="mt-1 text-sm text-muted">
            Add your first property to get started.
          </p>
        </Card>
      ) : (
        properties.map((property) => {
                   const propertyUnits = units
            .filter((unit) => unit.property_id === property.id)
            .map((unit) => {
              const tenant = tenants.find((t) => t.unit_id === unit.id)

              return {
                ...unit,
                tenant: tenant ? tenant.full_name : 'Not assigned',
                status: tenant ? 'Occupied' : 'Vacant',
              }
            })

          return (
            <Card key={property.id} className="overflow-hidden">

              {/* Property information */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-5">

                <div className="flex items-center gap-3">
                  <div className="flex size-12 items-center justify-center rounded-xl bg-info-bg text-info-text">
                    <Building2 size={24} />
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold">
                      {property.name}
                    </h2>

                    <p className="flex items-center gap-1 text-sm text-muted">
                      <MapPin size={14} />
                      {property.location}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openEditProperty(property)}
                  >
                    <Pencil size={15} />
                    Edit
                  </Button>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openAddUnit(property)}
                  >
                    <Plus size={15} />
                    Add Unit
                  </Button>
                </div>
              </div>

              {/* Units table */}
              <div className="border-t border-border">
                <div className="px-5 py-3">
                  <h3 className="font-semibold">
                    Units ({propertyUnits.length})
                  </h3>
                </div>

                <Table
                  columns={columns}
                  rows={propertyUnits}
                  emptyMessage="No units added yet."
                />
              </div>

            </Card>
          )
        })
      )}

      {/* Add/Edit Modal */}
      <Modal
        open={Boolean(modalType)}
        onClose={closeModal}
        title={modalTitles[modalType]}
        description={
          modalType === 'add-unit' || modalType === 'edit-unit'
            ? `Property: ${selectedProperty?.name || properties.find((p) => p.id === selectedUnit?.property_id)?.name || ''}`
            : 'Enter the property details below.'
        }
        footer={
          <>
            <Button
              variant="secondary"
              onClick={closeModal}
              disabled={saving}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              form="property-unit-form"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </>
        }
      >
        <form
          id="property-unit-form"
          onSubmit={handleSubmit}
          className="space-y-4"
        >

          {/* Property fields */}
          {(modalType === 'add-property' ||
            modalType === 'edit-property') && (
            <>
              <div>
                <label
                  htmlFor="property-name"
                  className="mb-1 block text-sm font-medium"
                >
                  Property Name
                </label>

                <input
                  id="property-name"
                  name="name"
                  type="text"
                  minLength={2}
                  maxLength={100}
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Sunrise Apartments"
                  required
                  className="h-11 w-full rounded-lg border border-input-border bg-surface px-3 outline-none focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="property-location"
                  className="mb-1 block text-sm font-medium"
                >
                  Location
                </label>

                <input
                  id="property-location"
                  name="location"
                  type="text"
                  minLength={2}
                  maxLength={200}
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. Nairobi, Westlands"
                  required
                  className="h-11 w-full rounded-lg border border-input-border bg-surface px-3 outline-none focus:border-primary"
                />
              </div>
            </>
          )}

          {/* Unit fields */}
          {(modalType === 'add-unit' ||
            modalType === 'edit-unit') && (
            <>
              <div>
                <label
                  htmlFor="unit-number"
                  className="mb-1 block text-sm font-medium"
                >
                  Unit Number
                </label>

                <input
                  id="unit-number"
                  name="unit_number"
                  type="text"
                  maxLength={20}
                  value={formData.unit_number}
                  onChange={handleChange}
                  placeholder="e.g. A101"
                  required
                  className="h-11 w-full rounded-lg border border-input-border bg-surface px-3 outline-none focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="monthly-rent"
                  className="mb-1 block text-sm font-medium"
                >
                  Monthly Rent (KSh)
                </label>

                <input
                  id="monthly-rent"
                  name="monthly_rent"
                  type="number"
                  min="1"
                  step="1"
                  value={formData.monthly_rent}
                  onChange={handleChange}
                  placeholder="e.g. 15000"
                  required
                  className="h-11 w-full rounded-lg border border-input-border bg-surface px-3 outline-none focus:border-primary"
                />
              </div>
            </>
          )}

          {formError && (
            <p className="text-sm text-danger">
              {formError}
            </p>
          )}

        </form>
      </Modal>

    </div>
  )
}

export default Properties
