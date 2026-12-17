function RentBanner({ tenant, paid, month }) {
  const amount = Number(tenant.monthly_rent).toLocaleString('en-KE')

  if (paid) {
    return (
      <div className="mb-4 rounded-lg border border-green-300 bg-green-100 p-4 text-green-800">
        {month} rent of KES {amount} is paid. Thank you!
      </div>
    )
  }

  const today = new Date()
  const year = today.getFullYear()
  const currentMonth = today.getMonth()

  const lastDay = new Date(year, currentMonth + 1, 0).getDate()
  const dueDay = Math.min(Number(tenant.rent_due_day || 5), lastDay)

  const due = new Date(year, currentMonth, dueDay)
  const todayDate = new Date(year, currentMonth, today.getDate())

  const days = Math.round((due - todayDate) / 86400000)

  const date = due.toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'long',
  })

  let message = `Rent of KES ${amount} is due on ${date}, in ${days} day${days === 1 ? '' : 's'}.`
  let color = 'border-yellow-300 bg-yellow-100 text-yellow-800'

  if (days === 0) {
    message = `Rent of KES ${amount} is due today.`
  }

  if (days < 0) {
    message = `Rent of KES ${amount} is overdue. It was due on ${date}.`
    color = 'border-red-300 bg-red-100 text-red-800'
  }

  return (
    <div className={`mb-4 rounded-lg border p-4 ${color}`}>
      🔔 {message}
    </div>
  )
}

export default RentBanner
