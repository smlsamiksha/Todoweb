import { createContext, useContext, useEffect, useState } from 'react'
import * as authService from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    authService
      .getMe()
      .then((data) => setUser(data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  async function register(payload) {
    const data = await authService.register(payload)
    setUser(data)
    return data
  }

  async function login(payload) {
    const data = await authService.login(payload)
    setUser(data)
    return data
  }

  async function logout() {
    await authService.logout()
    setUser(null)
  }

  function updateUser(data) {
    setUser((prev) => ({ ...prev, ...data }))
  }

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
