import { createContext, useContext } from 'react'
import type { AdminUser } from '../types/api'

export type AuthState =
  | { status: 'loading' }
  | { status: 'authenticated'; user: AdminUser }
  | { status: 'unauthenticated' }
  | { status: 'error'; message: string }

export interface AdminAuthContextValue {
  state: AuthState
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  retry: () => void
}

export const AdminAuthContext = createContext<AdminAuthContextValue | null>(null)

export function useAdminAuth(): AdminAuthContextValue {
  const context = useContext(AdminAuthContext)
  if (!context) throw new Error('useAdminAuth must be used inside AdminAuthProvider')
  return context
}
