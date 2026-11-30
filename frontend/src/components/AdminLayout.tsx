import { LayoutDashboard, LogOut, Mail, BriefcaseBusiness, Cpu, Wrench, UserRound } from 'lucide-react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAdminAuth } from '../hooks/useAdminAuth'
import { getApiErrorMessage } from '../services/api'

const links = [
  { to: '/admin', label: 'Visão geral', icon: LayoutDashboard, end: true },
  { to: '/admin/projects', label: 'Projetos', icon: BriefcaseBusiness },
  { to: '/admin/technologies', label: 'Tecnologias', icon: Cpu },
  { to: '/admin/services', label: 'Serviços', icon: Wrench },
  { to: '/admin/experiences', label: 'Experiências', icon: UserRound },
  { to: '/admin/contacts', label: 'Mensagens', icon: Mail },
  { to: '/admin/profile', label: 'Perfil do site', icon: UserRound },
]

export function AdminLayout() {
  const { state, logout } = useAdminAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const user = state.status === 'authenticated' ? state.user : null

  async function handleLogout() {
    setError('')
    try {
      await logout()
      navigate('/admin/login', { replace: true })
    } catch (logoutError) {
      setError(getApiErrorMessage(logoutError))
    }
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-brand" to="/admin">BRAGANÇA <span>TECH</span></Link>
        <p className="admin-sidebar-label">PAINEL</p>
        <nav className="admin-nav" aria-label="Navegação administrativa">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? 'admin-nav-link active' : 'admin-nav-link'}>
              <Icon size={18} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <span>{user?.name}</span>
          <button type="button" className="admin-logout" onClick={handleLogout}>
            <LogOut size={17} /> Sair
          </button>
        </div>
      </aside>
      <main className="admin-main">
        {error && <p className="admin-alert" role="alert">{error}</p>}
        <Outlet />
      </main>
    </div>
  )
}
