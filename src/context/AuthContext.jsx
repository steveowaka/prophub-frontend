import { createContext, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router'

const AuthContext = createContext(null)

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const TOKEN_KEY = 'prophub_token'

function getRedirectPath(userData) {
  return userData?.role === 'tenant' ? '/tenant-access' : '/'
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)))
  const navigate = useNavigate()

  // Restore user session on page reload if a token exists
  useEffect(() => {
    if (!token) return

    let isMounted = true

    async function fetchCurrentUser() {
      try {
        const res = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (!res.ok) {
          throw new Error('Session expired')
        }

        const userData = await res.json()
        if (isMounted) {
          setUser(userData)
        }
      } catch {
        localStorage.removeItem(TOKEN_KEY)
        if (isMounted) {
          setToken(null)
          setUser(null)
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchCurrentUser()
    return () => {
      isMounted = false
    }
  }, [token])

  function saveSession(data) {
    localStorage.setItem(TOKEN_KEY, data.access_token)
    setToken(data.access_token)
    setUser(data.user)
  }

  async function login(email, password) {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.detail || 'Invalid email or password')
    }

    saveSession(data)
    navigate(getRedirectPath(data.user))
  }

  async function register(fullName, email, password, role = 'landlord') {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name: fullName, email, password, role }),
    })

    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.detail || 'Registration failed')
    }

    saveSession(data)
    navigate(getRedirectPath(data.user))
  }

  async function loginWithGoogle(credential) {
    const res = await fetch(`${API_URL}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential }),
    })

    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.detail || 'Google sign-in failed')
    }

    saveSession(data)
    navigate(getRedirectPath(data.user))
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setUser(null)
    navigate('/login')
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return context
}