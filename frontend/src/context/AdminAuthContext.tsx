import axios from 'axios'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { getCurrentAdmin, getApiErrorMessage, login as loginRequest, logout as logoutRequest } from '../services/api'
import { AdminAuthContext } from '../hooks/useAdminAuth'
import type { AuthState, AdminAuthContextValue } from '../hooks/useAdminAuth'

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const generation = useRef(0)
  const location = useLocation()

  useEffect(() => {
    if (!location.pathname.startsWith('/admin') || location.pathname === '/admin/login') return
    let active = true
    const requestGeneration = generation.current
    getCurrentAdmin()
      .then((user) => {
        if (active && generation.current === requestGeneration) setState({ status: 'authenticated', user })
      })
      .catch((error: unknown) => {
        if (!active || generation.current !== requestGeneration) return
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          setState({ status: 'unauthenticated' })
        } else {
          setState({ status: 'error', message: getApiErrorMessage(error) })
        }
      })
    return () => { active = false }
  }, [attempt, location.pathname])

  const login = useCallback(async (email: string, password: string) => {
    const requestGeneration = ++generation.current
    try {
      const response = await loginRequest({ email, password })
      if (generation.current === requestGeneration) {
        setState({ status: 'authenticated', user: response.user })
      }
    } catch (error) {
      if (generation.current === requestGeneration) setState({ status: 'unauthenticated' })
      throw error
    }
  }, [])

  const logout = useCallback(async () => {
    generation.current += 1
    await logoutRequest()
    setState({ status: 'unauthenticated' })
  }, [])

  const value = useMemo<AdminAuthContextValue>(() => ({
    state,
    login,
    logout,
    retry: () => setAttempt((value) => value + 1),
  }), [state, login, logout])

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}
