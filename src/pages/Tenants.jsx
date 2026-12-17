import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import Table from '../components/ui/Table'
import StatusBadge from '../components/ui/StatusBadge'
import AddTenantForm from '../components/tenants/AddTenantForm'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

