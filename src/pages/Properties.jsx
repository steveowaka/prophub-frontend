import { useEffect, useState } from 'react'
import { Plus, Building2, MapPin, Pencil } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { apiGet, apiPost } from '../services/api'
import Card from '../components/ui/Card'
import Table from '../components/ui/Table'
import StatusBadge from '../components/ui/StatusBadge'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'

function Properties() {
  const { token } = useAuth()

  const [properties, setProperties] = useState([])
  const [units, setUnits] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    location: '',
  })

  useEffect(() => {
    async function loadProperties() {
      try {
        setLoading(true)
        setError('')

        const [propertyData, unitData] = await Promise.all([
          apiGet('/properties/', token),
          apiGet('/units/', token),
        ])

        setProperties(propertyData)
        setUnits(unitData)
      } catch (err) {
        setError(err.message || 'Failed to load properties.')
      } finally {
        setLoading(false)
      }
    }

    if (token) {
      loadProperties()
    }
  }, [token])

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleAddProperty(event) {
    event.preventDefault()

    try {
      setSaving(true)
      setFormError('')

      const newProperty = await apiPost(
        '/properties/',
        {
          name: formData.name.trim(),
          location: formData.location.trim(),
        },
        token
      )

      setProperties((previous) => [...previous, newProperty])

      setFormData({
        name: '',
        location: '',
      })

      setShowModal(false)
    } catch (err) {
      setFormError(err.message || 'Failed to add property.')
    } finally {
      setSaving(false)
    }
  }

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
      render: () => (
        <button
          type="button"
          className="text-muted hover:text-primary"
          aria-label="Edit unit"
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

        <Button onClick={() => setShowModal(true)}>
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
            .map((unit) => ({
              ...unit,
              tenant: 'Not assigned',
              status: 'Pending',
            }))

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
                  <Button variant="secondary" size="sm">
                    <Pencil size={15} />
                    Edit
                  </Button>

                  <Button variant="secondary" size="sm">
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

      {/* Add Property Modal */}
      <Modal
        open={showModal}
        onClose={() => {
          if (!saving) {
            setShowModal(false)
            setFormError('')
          }
        }}
        title="Add Property"
        description="Enter the details of your new property."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setShowModal(false)}
              disabled={saving}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              form="add-property-form"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Property'}
            </Button>
          </>
        }
      >
        <form
          id="add-property-form"
          onSubmit={handleAddProperty}
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="name"
              className="mb-1 block text-sm font-medium"
            >
              Property Name
            </label>

            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Sunrise Apartments"
              required
              className="h-11 w-full rounded-lg border border-input-border bg-surface px-3 outline-none focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="location"
              className="mb-1 block text-sm font-medium"
            >
              Location
            </label>

            <input
              id="location"
              name="location"
              type="text"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g. Nairobi, Westlands"
              required
              className="h-11 w-full rounded-lg border border-input-border bg-surface px-3 outline-none focus:border-primary"
            />
          </div>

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