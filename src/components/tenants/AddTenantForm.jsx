import { useState } from 'react'
import Card from '../ui/Card'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Button from '../ui/Button'

// Today as "YYYY-MM-DD", the format a date input uses
function today() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

const initialForm = {
  fullName: '',
  phone: '',
  idNumber: '',
  unitId: '',
  moveInDate: today(),
}

