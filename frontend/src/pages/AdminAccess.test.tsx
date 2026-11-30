import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { AdminAuthContext } from '../hooks/useAdminAuth'
import type { AdminAuthContextValue, AuthState } from '../hooks/useAdminAuth'
import { AdminRoute } from '../components/AdminRoute'
import { AdminLoginPage } from './AdminLoginPage'

vi.mock('../services/api', () => ({
  getApiErrorMessage: vi.fn(() => 'Não foi possível autenticar.'),
}))

function renderRoutes(initialPath: string, state: AuthState, login = vi.fn(async () => {})) {
  const authValue: AdminAuthContextValue = {
    state,
    login,
    logout: vi.fn(async () => {}),
    retry: vi.fn(),
  }

  return {
    ...render(
      <MemoryRouter initialEntries={[initialPath]}>
        <AdminAuthContext.Provider value={authValue}>
          <Routes>
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<p>Dashboard privado</p>} />
            <Route element={<AdminRoute />}>
              <Route path="/admin/projects" element={<p>Projetos privados</p>} />
            </Route>
          </Routes>
        </AdminAuthContext.Provider>
      </MemoryRouter>,
    ),
    login,
  }
}

describe('admin access', () => {
  it('redirects unauthenticated users from protected pages to login', async () => {
    renderRoutes('/admin/projects', { status: 'unauthenticated' })

    expect(await screen.findByRole('heading', { name: 'Acesso administrativo' })).toBeInTheDocument()
  })

  it('shows protected content to an authenticated administrator', () => {
    renderRoutes('/admin/projects', {
      status: 'authenticated',
      user: { email: 'admin@example.com', name: 'Admin', role: 'ADMIN' },
    })

    expect(screen.getByText('Projetos privados')).toBeInTheDocument()
  })

  it('submits the login form and navigates to the dashboard', async () => {
    const user = userEvent.setup()
    const login = vi.fn(async () => {})
    renderRoutes('/admin/login', { status: 'unauthenticated' }, login)

    await user.type(screen.getByRole('textbox', { name: 'E-mail' }), 'admin@example.com')
    await user.type(screen.getByLabelText('Senha'), 'my-secure-password')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByText('Dashboard privado')).toBeInTheDocument()
    expect(login).toHaveBeenCalledWith('admin@example.com', 'my-secure-password')
  })

  it('displays login failures to the user', async () => {
    const login = vi.fn(async () => { throw new Error('Rejected login') })
    renderRoutes('/admin/login', { status: 'unauthenticated' }, login)

    fireEvent.change(screen.getByRole('textbox', { name: 'E-mail' }), {
      target: { value: 'admin@example.com' },
    })
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'incorrect-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível autenticar.')
  })
})
