import { useState, type FormEvent } from 'react'
import { ArrowUpRight, CheckCircle2, Code2, Mail, MessageSquare, Network } from 'lucide-react'
import { PageIntro } from '../components/PageIntro'
import { ErrorMessage, LoadingMessage } from '../components/ResourceMessage'
import { useResource } from '../hooks/useResource'
import { usePageMeta } from '../hooks/usePageMeta'
import { getApiErrorMessage, getProfile, submitContact } from '../services/api'
import type { ContactInput } from '../types/api'

const initialForm: ContactInput = { name: '', email: '', subject: '', message: '' }

export function ContactPage() {
  const profile = useResource(getProfile)
  const [form, setForm] = useState(initialForm)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  usePageMeta(
    'Contato',
    'Entre em contato com a Bragança Tech para conversar sobre seu próximo projeto.',
  )

  function updateField(field: keyof ContactInput, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
    setError('')
    setSuccess('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    setSuccess('')

    try {
      const response = await submitContact(form)
      setSuccess(response.message)
      setForm(initialForm)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page-shell">
      <div className="container">
        <PageIntro
          eyebrow="Contato"
          title="Vamos conversar sobre sua ideia?"
          description="Conte um pouco sobre seu desafio. Vamos entender o contexto e pensar juntos no próximo passo."
        />
        <div className="contact-grid">
          <section className="contact-form-panel">
            <div className="contact-panel-heading">
              <span className="service-icon"><MessageSquare size={20} /></span>
              <div>
                <h2>Envie uma mensagem</h2>
                <p>Responderemos assim que possível.</p>
              </div>
            </div>
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <label>
                  Nome
                  <input
                    autoComplete="name"
                    maxLength={100}
                    name="name"
                    onChange={(event) => updateField('name', event.target.value)}
                    required
                    value={form.name}
                  />
                </label>
                <label>
                  E-mail
                  <input
                    autoComplete="email"
                    maxLength={180}
                    name="email"
                    onChange={(event) => updateField('email', event.target.value)}
                    required
                    type="email"
                    value={form.email}
                  />
                </label>
              </div>
              <label>
                Assunto
                <input
                  maxLength={180}
                  name="subject"
                  onChange={(event) => updateField('subject', event.target.value)}
                  required
                  value={form.subject}
                />
              </label>
              <label>
                Mensagem
                <textarea
                  maxLength={4000}
                  minLength={10}
                  name="message"
                  onChange={(event) => updateField('message', event.target.value)}
                  required
                  rows={6}
                  value={form.message}
                />
              </label>
              {error && <ErrorMessage message={error} />}
              {success && (
                <div className="form-success" role="status">
                  <CheckCircle2 size={19} /> {success}
                </div>
              )}
              <button className="button button-primary submit-button" disabled={submitting} type="submit">
                {submitting ? 'Enviando...' : 'Enviar mensagem'}
                <ArrowUpRight size={17} />
              </button>
            </form>
          </section>

          <aside className="contact-info-panel">
            <span className="eyebrow">Outros canais</span>
            <h2>Prefere falar diretamente?</h2>
            <p>Use os canais institucionais cadastrados ou envie uma mensagem pelo formulário.</p>
            {profile.status === 'loading' && <LoadingMessage label="Carregando canais de contato..." />}
            {profile.status === 'error' && <ErrorMessage message={profile.message} />}
            {profile.status === 'success' && (
              <div className="contact-links">
                {profile.data.email && (
                  <a href={`mailto:${profile.data.email}`}>
                    <span className="contact-link-icon"><Mail size={18} /></span>
                    <span><small>E-mail</small>{profile.data.email}</span>
                    <ArrowUpRight size={16} />
                  </a>
                )}
                {profile.data.linkedinUrl && (
                  <a href={profile.data.linkedinUrl} target="_blank" rel="noreferrer">
                    <span className="contact-link-icon"><Network size={18} /></span>
                    <span><small>LinkedIn</small>Visitar perfil</span>
                    <ArrowUpRight size={16} />
                  </a>
                )}
                {profile.data.githubUrl && (
                  <a href={profile.data.githubUrl} target="_blank" rel="noreferrer">
                    <span className="contact-link-icon"><Code2 size={18} /></span>
                    <span><small>GitHub</small>Conhecer projetos</span>
                    <ArrowUpRight size={16} />
                  </a>
                )}
                {!profile.data.email && !profile.data.linkedinUrl && !profile.data.githubUrl && (
                  <p className="contact-not-configured">
                    Os canais diretos ainda não foram configurados. Utilize o formulário ao lado.
                  </p>
                )}
              </div>
            )}
            <div className="contact-note">
              <span className="eyebrow">Sua mensagem é importante</span>
              <p>As informações enviadas são usadas para responder ao seu contato.</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
