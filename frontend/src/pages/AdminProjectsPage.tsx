import { useEffect, useState, type FormEvent } from 'react'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import {
  deleteProject,
  getAdminProjects,
  getAdminTechnologies,
  getApiErrorMessage,
  saveProject,
} from '../services/api'
import type { Project, ProjectInput, Technology } from '../types/api'

const emptyProject: ProjectInput = {
  title: '',
  description: '',
  detailedDescription: '',
  imageUrl: '',
  githubUrl: '',
  demoUrl: '',
  category: '',
  featured: false,
  displayOrder: 0,
  active: true,
  technologyIds: [],
}

async function fetchProjectData() {
  const [projectPage, technologyPage] = await Promise.all([getAdminProjects(), getAdminTechnologies()])
  return { projects: projectPage.content, technologies: technologyPage.content }
}

export function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [technologies, setTechnologies] = useState<Technology[]>([])
  const [form, setForm] = useState<ProjectInput>(emptyProject)
  const [editingId, setEditingId] = useState<number>()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  async function load() {
    try {
      const data = await fetchProjectData()
      setError('')
      setProjects(data.projects)
      setTechnologies(data.technologies)
    } catch (loadError) {
      setError(getApiErrorMessage(loadError))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    fetchProjectData()
      .then((data) => {
        if (!active) return
        setProjects(data.projects)
        setTechnologies(data.technologies)
      })
      .catch((loadError: unknown) => {
        if (active) setError(getApiErrorMessage(loadError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  function edit(project: Project) {
    setEditingId(project.id)
    setForm({
      title: project.title,
      description: project.description,
      detailedDescription: project.detailedDescription ?? '',
      imageUrl: project.imageUrl ?? '',
      githubUrl: project.githubUrl ?? '',
      demoUrl: project.demoUrl ?? '',
      category: project.category ?? '',
      featured: project.featured,
      displayOrder: project.displayOrder,
      active: project.active,
      technologyIds: project.technologies.map((technology) => technology.id),
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function resetForm() {
    setEditingId(undefined)
    setForm(emptyProject)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await saveProject({
        ...form,
        detailedDescription: form.detailedDescription || null,
        imageUrl: form.imageUrl || null,
        githubUrl: form.githubUrl || null,
        demoUrl: form.demoUrl || null,
        category: form.category || null,
      }, editingId)
      resetForm()
      await load()
    } catch (saveError) {
      setError(getApiErrorMessage(saveError))
    } finally {
      setSaving(false)
    }
  }

  async function remove(project: Project) {
    if (!window.confirm(`Excluir o projeto “${project.title}”?`)) return
    setError('')
    try {
      await deleteProject(project.id)
      await load()
    } catch (deleteError) {
      setError(getApiErrorMessage(deleteError))
    }
  }

  function toggleTechnology(id: number) {
    setForm((current) => ({
      ...current,
      technologyIds: current.technologyIds.includes(id)
        ? current.technologyIds.filter((technologyId) => technologyId !== id)
        : [...current.technologyIds, id],
    }))
  }

  return (
    <section className="admin-page">
      <header className="admin-page-header"><div><p className="eyebrow">PORTFÓLIO</p><h1>Projetos</h1></div></header>
      {error && <p className="admin-alert" role="alert">{error}</p>}
      <div className="admin-content-grid">
        <form className="admin-card admin-form" onSubmit={handleSubmit}>
          <div className="admin-card-heading">
            <h2>{editingId ? 'Editar projeto' : 'Novo projeto'}</h2>
            {editingId && <button className="admin-icon-action" type="button" onClick={resetForm} aria-label="Cancelar edição"><X size={18} /></button>}
          </div>
          <label>Título<input required maxLength={180} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
          <label>Descrição curta<textarea required maxLength={500} rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
          <label>Descrição detalhada<textarea maxLength={4000} rows={4} value={form.detailedDescription ?? ''} onChange={(event) => setForm({ ...form, detailedDescription: event.target.value })} /></label>
          <div className="admin-form-row">
            <label>Categoria<input maxLength={80} value={form.category ?? ''} onChange={(event) => setForm({ ...form, category: event.target.value })} /></label>
            <label>Ordem<input type="number" required value={form.displayOrder} onChange={(event) => setForm({ ...form, displayOrder: Number(event.target.value) })} /></label>
          </div>
          <label>URL da imagem<input type="url" maxLength={255} value={form.imageUrl ?? ''} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} /></label>
          <div className="admin-form-row">
            <label>GitHub<input type="url" maxLength={255} value={form.githubUrl ?? ''} onChange={(event) => setForm({ ...form, githubUrl: event.target.value })} /></label>
            <label>Demo<input type="url" maxLength={255} value={form.demoUrl ?? ''} onChange={(event) => setForm({ ...form, demoUrl: event.target.value })} /></label>
          </div>
          <fieldset className="admin-checklist">
            <legend>Tecnologias</legend>
            {technologies.map((technology) => (
              <label key={technology.id} className="admin-checkbox">
                <input type="checkbox" checked={form.technologyIds.includes(technology.id)} onChange={() => toggleTechnology(technology.id)} />
                {technology.name}
              </label>
            ))}
            {technologies.length === 0 && <span className="admin-muted">Cadastre tecnologias antes de vinculá-las.</span>}
          </fieldset>
          <label className="admin-checkbox"><input type="checkbox" checked={form.featured} onChange={(event) => setForm({ ...form, featured: event.target.checked })} />Projeto em destaque</label>
          <label className="admin-checkbox"><input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} />Visível no site</label>
          <button className="button button-primary" type="submit" disabled={saving}><Plus size={17} />{saving ? 'Salvando…' : editingId ? 'Salvar alterações' : 'Adicionar projeto'}</button>
        </form>

        <div className="admin-card">
          <h2>Projetos cadastrados</h2>
          {loading && <p className="admin-muted">Carregando projetos…</p>}
          {!loading && projects.length === 0 && <p className="admin-muted">Nenhum projeto cadastrado.</p>}
          <div className="admin-item-list">
            {projects.map((project) => (
              <article className="admin-list-item" key={project.id}>
                <div><strong>{project.title}</strong><span>{project.category || 'Sem categoria'} · {project.active ? 'Publicado' : 'Oculto'}</span></div>
                <div className="admin-item-actions">
                  <button type="button" className="admin-icon-action" aria-label={`Editar ${project.title}`} onClick={() => edit(project)}><Pencil size={17} /></button>
                  <button type="button" className="admin-icon-action danger" aria-label={`Excluir ${project.title}`} onClick={() => void remove(project)}><Trash2 size={17} /></button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
