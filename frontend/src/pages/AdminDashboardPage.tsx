import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getApiErrorMessage, getDashboardSummary } from '../services/api'
import type { DashboardSummary } from '../types/api'

export function AdminDashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getDashboardSummary()
      .then(setSummary)
      .catch((loadError: unknown) => setError(getApiErrorMessage(loadError)))
  }, [])

  return (
    <section className="admin-page">
      <header className="admin-page-header">
        <div><p className="eyebrow">BRAGANÇA TECH</p><h1>Visão geral</h1></div>
      </header>
      {error && <p className="admin-alert" role="alert">{error}</p>}
      {!summary && !error && <p className="admin-muted" aria-live="polite">Carregando indicadores…</p>}
      {summary && (
        <>
          <div className="admin-stat-grid">
            <article className="admin-stat-card"><span>Projetos</span><strong>{summary.projects}</strong><Link to="/admin/projects">Gerenciar projetos</Link></article>
            <article className="admin-stat-card"><span>Tecnologias</span><strong>{summary.technologies}</strong><Link to="/admin/technologies">Gerenciar tecnologias</Link></article>
            <article className="admin-stat-card"><span>Serviços</span><strong>{summary.services}</strong><Link to="/admin/services">Gerenciar serviços</Link></article>
            <article className="admin-stat-card"><span>Mensagens recebidas</span><strong>{summary.messages}</strong><Link to="/admin/contacts">{summary.unreadMessages} não lidas</Link></article>
          </div>
          <div className="admin-welcome-card">
            <h2>Seu conteúdo, em um só lugar</h2>
            <p>Atualize o portfólio, mantenha as informações institucionais e acompanhe as mensagens recebidas pelo site.</p>
            <Link className="button button-primary button-small" to="/admin/profile">Editar perfil institucional</Link>
          </div>
        </>
      )}
    </section>
  )
}
