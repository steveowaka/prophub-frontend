import { useState } from 'react'
import Modal from '../ui/Modal'
import Input from '../ui/Input'
import Button from '../ui/Button'

function formatDate(value) {
  return new Date(value + 'T00:00:00').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function endOfThisMonth() {
  const now = new Date()
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
  const month = String(lastDay.getMonth() + 1).padStart(2, '0')
  return `${lastDay.getFullYear()}-${month}-${lastDay.getDate()}`
}

function nextMonthName(value) {
  const date = new Date(value + 'T00:00:00')
  const nextMonth = new Date(date.getFullYear(), date.getMonth() + 1, 1)
  return nextMonth.toLocaleDateString('en-US', { month: 'long' })
}
