import { useState, type FormEvent } from 'react'
import { ArrowLeft, LockKeyhole } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAdminAuth } from '../hooks/useAdminAuth'
import { getApiErrorMessage } from '../services/api'

export function AdminLoginPage() {
  const { login } = useAdminAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/admin'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(email, password)
      navigate(redirectTo, { replace: true })
    } catch (loginError) {
      setError(getApiErrorMessage(loginError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="admin-login-page">
      <Link to="/" className="admin-back-link"><ArrowLeft size={17} /> Voltar ao site</Link>
      <section className="admin-login-card">
        <span className="admin-login-icon"><LockKeyhole aria-hidden="true" size={22} /></span>
        <p className="eyebrow">ÁREA RESTRITA</p>
        <h1>Acesso administrativo</h1>
        <p className="admin-muted">Entre com as credenciais de administrador.</p>
        <form className="admin-form" onSubmit={handleSubmit}>
          <label>
            E-mail
            <input autoComplete="username" type="email" required maxLength={180} value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label>
            Senha
            <input autoComplete="current-password" type="password" required maxLength={72} value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          {error && <p className="admin-alert" role="alert">{error}</p>}
          <button className="button button-primary" type="submit" disabled={submitting}>
            {submitting ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
      </section>
    </main>
  )
}
