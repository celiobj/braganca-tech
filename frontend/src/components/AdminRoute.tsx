import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAdminAuth } from '../hooks/useAdminAuth'

export function AdminRoute() {
  const { state, retry } = useAdminAuth()
  const location = useLocation()

  if (state.status === 'loading') {
    return <main className="admin-state" aria-live="polite">Verificando sessão…</main>
  }
  if (state.status === 'error') {
    return (
      <main className="admin-state" role="alert">
        <p>{state.message}</p>
        <button className="button button-primary" type="button" onClick={retry}>Tentar novamente</button>
      </main>
    )
  }
  if (state.status === 'unauthenticated') {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}
