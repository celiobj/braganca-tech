import { useEffect, useState, type FormEvent } from 'react'
import { getApiErrorMessage, getProfile, updateProfile } from '../services/api'
import type { ProfileInput } from '../types/api'

const emptyProfile: ProfileInput = {
  companyName: '',
  slogan: '',
  description: '',
  about: '',
  email: '',
  phone: '',
  linkedinUrl: '',
  githubUrl: '',
  logoUrl: '',
}

export function AdminProfilePage() {
  const [profile, setProfile] = useState<ProfileInput>(emptyProfile)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getProfile()
      .then(({ id: _id, ...current }) => setProfile(current))
      .catch((loadError: unknown) => setError(getApiErrorMessage(loadError)))
      .finally(() => setLoading(false))
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      const saved = await updateProfile({
        ...profile,
        description: profile.description || null,
        about: profile.about || null,
        email: profile.email || null,
        phone: profile.phone || null,
        linkedinUrl: profile.linkedinUrl || null,
        githubUrl: profile.githubUrl || null,
        logoUrl: profile.logoUrl || null,
      })
      setProfile({
        companyName: saved.companyName,
        slogan: saved.slogan,
        description: saved.description,
        about: saved.about,
        email: saved.email,
        phone: saved.phone,
        linkedinUrl: saved.linkedinUrl,
        githubUrl: saved.githubUrl,
        logoUrl: saved.logoUrl,
      })
      setSuccess('Perfil institucional atualizado.')
    } catch (saveError) {
      setError(getApiErrorMessage(saveError))
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page-header"><div><p className="eyebrow">IDENTIDADE DO SITE</p><h1>Perfil institucional</h1></div></header>
      {error && <p className="admin-alert" role="alert">{error}</p>}
      {success && <p className="admin-success" role="status">{success}</p>}
      {loading ? <p className="admin-muted">Carregando perfil…</p> : (
        <form className="admin-card admin-form admin-profile-form" onSubmit={handleSubmit}>
          <label>Nome da empresa<input required maxLength={120} value={profile.companyName} onChange={(event) => setProfile({ ...profile, companyName: event.target.value })} /></label>
          <label>Slogan<input required maxLength={180} value={profile.slogan} onChange={(event) => setProfile({ ...profile, slogan: event.target.value })} /></label>
          <label>Descrição<textarea maxLength={4000} rows={4} value={profile.description ?? ''} onChange={(event) => setProfile({ ...profile, description: event.target.value })} /></label>
          <label>Sobre<textarea maxLength={4000} rows={5} value={profile.about ?? ''} onChange={(event) => setProfile({ ...profile, about: event.target.value })} /></label>
          <div className="admin-form-row">
            <label>E-mail<input type="email" maxLength={180} value={profile.email ?? ''} onChange={(event) => setProfile({ ...profile, email: event.target.value })} /></label>
            <label>Telefone<input maxLength={30} value={profile.phone ?? ''} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} /></label>
          </div>
          <div className="admin-form-row">
            <label>LinkedIn<input type="url" maxLength={255} value={profile.linkedinUrl ?? ''} onChange={(event) => setProfile({ ...profile, linkedinUrl: event.target.value })} /></label>
            <label>GitHub<input type="url" maxLength={255} value={profile.githubUrl ?? ''} onChange={(event) => setProfile({ ...profile, githubUrl: event.target.value })} /></label>
          </div>
          <label>URL do logotipo<input type="url" maxLength={255} value={profile.logoUrl ?? ''} onChange={(event) => setProfile({ ...profile, logoUrl: event.target.value })} /></label>
          <button className="button button-primary" type="submit" disabled={saving}>{saving ? 'Salvando…' : 'Salvar alterações'}</button>
        </form>
      )}
    </section>
  )
}
