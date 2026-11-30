import { useEffect, useState } from 'react'
import { Check, Trash2 } from 'lucide-react'
import { deleteContact, getApiErrorMessage, getContactMessages, markContactRead } from '../services/api'
import type { ContactMessage } from '../types/api'

async function fetchMessages() {
  const page = await getContactMessages()
  return page.content
}

export function AdminContactsPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetchMessages()
      .then((data) => {
        if (active) setMessages(data)
      })
      .catch((loadError: unknown) => {
        if (active) setError(getApiErrorMessage(loadError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  async function handleRead(message: ContactMessage) {
    setError('')
    try {
      const updated = await markContactRead(message.id)
      setMessages((current) => current.map((item) => item.id === updated.id ? updated : item))
    } catch (updateError) {
      setError(getApiErrorMessage(updateError))
    }
  }

  async function handleDelete(message: ContactMessage) {
    if (!window.confirm(`Excluir a mensagem de ${message.name}?`)) return
    setError('')
    try {
      await deleteContact(message.id)
      setMessages((current) => current.filter((item) => item.id !== message.id))
    } catch (deleteError) {
      setError(getApiErrorMessage(deleteError))
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page-header"><div><p className="eyebrow">CAIXA DE ENTRADA</p><h1>Mensagens</h1></div></header>
      {error && <p className="admin-alert" role="alert">{error}</p>}
      {loading && <p className="admin-muted">Carregando mensagens…</p>}
      {!loading && messages.length === 0 && <div className="admin-card"><p className="admin-muted">Nenhuma mensagem recebida.</p></div>}
      <div className="admin-message-list">
        {messages.map((message) => (
          <article className={`admin-card admin-message${message.read ? '' : ' unread'}`} key={message.id}>
            <div className="admin-message-heading">
              <div><h2>{message.subject}</h2><span>{message.name} · <a href={`mailto:${message.email}`}>{message.email}</a></span></div>
              <time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleString('pt-BR')}</time>
            </div>
            <p>{message.message}</p>
            <div className="admin-item-actions">
              {!message.read && <button type="button" className="admin-action-button" onClick={() => void handleRead(message)}><Check size={16} />Marcar como lida</button>}
              <button type="button" className="admin-action-button danger" onClick={() => void handleDelete(message)}><Trash2 size={16} />Excluir</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
