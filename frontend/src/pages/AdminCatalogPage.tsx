import { useEffect, useState, type FormEvent } from 'react'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { useParams } from 'react-router-dom'
import {
  deleteExperience,
  deleteService,
  deleteTechnology,
  getAdminExperiences,
  getAdminServices,
  getAdminTechnologies,
  getApiErrorMessage,
  saveExperience,
  saveService,
  saveTechnology,
} from '../services/api'
import type { Experience, Service, Technology } from '../types/api'

type CatalogSection = 'technologies' | 'services' | 'experiences'
type CatalogItem = Technology | Service | Experience

interface CatalogDraft {
  name: string
  category: string
  icon: string
  description: string
  company: string
  position: string
  startDate: string
  endDate: string
  current: boolean
  displayOrder: number
  active: boolean
}

const emptyDraft: CatalogDraft = {
  name: '',
  category: '',
  icon: '',
  description: '',
  company: '',
  position: '',
  startDate: '',
  endDate: '',
  current: false,
  displayOrder: 0,
  active: true,
}

const labels: Record<CatalogSection, { title: string; item: string }> = {
  technologies: { title: 'Tecnologias', item: 'Tecnologia' },
  services: { title: 'Serviços', item: 'Serviço' },
  experiences: { title: 'Experiências', item: 'Experiência' },
}

async function fetchItems(catalog: CatalogSection): Promise<CatalogItem[]> {
  if (catalog === 'technologies') return (await getAdminTechnologies()).content
  if (catalog === 'services') return (await getAdminServices()).content
  if (catalog === 'experiences') return getAdminExperiences()
  throw new Error('Seção administrativa inválida')
}

export function AdminCatalogPage() {
  const { section } = useParams()
  const catalog = section as CatalogSection
  const [items, setItems] = useState<CatalogItem[]>([])
  const [draft, setDraft] = useState<CatalogDraft>(emptyDraft)
  const [editingId, setEditingId] = useState<number>()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  async function load() {
    try {
      setItems(await fetchItems(catalog))
      setError('')
    } catch (loadError) {
      setError(getApiErrorMessage(loadError))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    fetchItems(catalog)
      .then((data) => {
        if (active) setItems(data)
      })
      .catch((loadError: unknown) => {
        if (active) setError(getApiErrorMessage(loadError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [catalog])

  function reset() {
    setEditingId(undefined)
    setDraft(emptyDraft)
  }

  function edit(item: CatalogItem) {
    setEditingId(item.id)
    if (catalog === 'experiences') {
      const experience = item as Experience
      setDraft({
        ...emptyDraft,
        company: experience.company,
        position: experience.position,
        description: experience.description ?? '',
        startDate: experience.startDate ?? '',
        endDate: experience.endDate ?? '',
        current: experience.current,
        displayOrder: experience.displayOrder,
      })
      return
    }
    const contentItem = item as Technology | Service
    setDraft({
      ...emptyDraft,
      name: contentItem.name,
      category: catalog === 'technologies' ? (contentItem as Technology).category : '',
      icon: contentItem.icon ?? '',
      description: catalog === 'services' ? (contentItem as Service).description : '',
      displayOrder: contentItem.displayOrder,
      active: contentItem.active,
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (catalog === 'technologies') {
        await saveTechnology({
          name: draft.name,
          category: draft.category,
          icon: draft.icon || null,
          displayOrder: draft.displayOrder,
          active: draft.active,
        }, editingId)
      } else if (catalog === 'services') {
        await saveService({
          name: draft.name,
          description: draft.description,
          icon: draft.icon || null,
          displayOrder: draft.displayOrder,
          active: draft.active,
        }, editingId)
      } else {
        await saveExperience({
          company: draft.company,
          position: draft.position,
          description: draft.description || null,
          startDate: draft.startDate || null,
          endDate: draft.current ? null : draft.endDate || null,
          current: draft.current,
          displayOrder: draft.displayOrder,
        }, editingId)
      }
      reset()
      await load()
    } catch (saveError) {
      setError(getApiErrorMessage(saveError))
    } finally {
      setSaving(false)
    }
  }

  async function remove(item: CatalogItem) {
    const name = displayName(item, catalog)
    if (!window.confirm(`Excluir “${name}”?`)) return
    setError('')
    try {
      if (catalog === 'technologies') await deleteTechnology(item.id)
      else if (catalog === 'services') await deleteService(item.id)
      else await deleteExperience(item.id)
      await load()
    } catch (deleteError) {
      setError(getApiErrorMessage(deleteError))
    }
  }

  const meta = labels[catalog]
  if (!meta) return <p className="admin-alert" role="alert">Seção administrativa não encontrada.</p>

  return (
    <section className="admin-page">
      <header className="admin-page-header"><div><p className="eyebrow">CONTEÚDO DO SITE</p><h1>{meta.title}</h1></div></header>
      {error && <p className="admin-alert" role="alert">{error}</p>}
      <div className="admin-content-grid">
        <form className="admin-card admin-form" onSubmit={handleSubmit}>
          <div className="admin-card-heading">
            <h2>{editingId ? `Editar ${meta.item.toLowerCase()}` : `Nova ${meta.item.toLowerCase()}`}</h2>
            {editingId && <button className="admin-icon-action" type="button" onClick={reset} aria-label="Cancelar edição"><X size={18} /></button>}
          </div>
          {catalog === 'experiences' ? (
            <>
              <label>Empresa<input required maxLength={120} value={draft.company} onChange={(event) => setDraft({ ...draft, company: event.target.value })} /></label>
              <label>Cargo<input required maxLength={120} value={draft.position} onChange={(event) => setDraft({ ...draft, position: event.target.value })} /></label>
              <label>Descrição<textarea maxLength={4000} rows={4} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label>
              <div className="admin-form-row">
                <label>Início<input type="date" value={draft.startDate} onChange={(event) => setDraft({ ...draft, startDate: event.target.value })} /></label>
                <label>Fim<input type="date" disabled={draft.current} value={draft.endDate} onChange={(event) => setDraft({ ...draft, endDate: event.target.value })} /></label>
              </div>
              <label className="admin-checkbox"><input type="checkbox" checked={draft.current} onChange={(event) => setDraft({ ...draft, current: event.target.checked })} />Experiência atual</label>
            </>
          ) : (
            <>
              <label>Nome<input required maxLength={catalog === 'services' ? 120 : 100} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
              {catalog === 'technologies' && <label>Categoria<input required maxLength={50} value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} /></label>}
              {catalog === 'services' && <label>Descrição<textarea required maxLength={500} rows={4} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label>}
              <label>Ícone<input maxLength={100} value={draft.icon} onChange={(event) => setDraft({ ...draft, icon: event.target.value })} /></label>
              <label className="admin-checkbox"><input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} />Ativo no site</label>
            </>
          )}
          <label>Ordem de exibição<input type="number" required value={draft.displayOrder} onChange={(event) => setDraft({ ...draft, displayOrder: Number(event.target.value) })} /></label>
          <button className="button button-primary" type="submit" disabled={saving}><Plus size={17} />{saving ? 'Salvando…' : 'Salvar'}</button>
        </form>

        <div className="admin-card">
          <h2>Itens cadastrados</h2>
          {loading && <p className="admin-muted">Carregando…</p>}
          {!loading && items.length === 0 && <p className="admin-muted">Nenhum item cadastrado.</p>}
          <div className="admin-item-list">
            {items.map((item) => (
              <article className="admin-list-item" key={item.id}>
                <div><strong>{displayName(item, catalog)}</strong><span>{itemDetail(item, catalog)}</span></div>
                <div className="admin-item-actions">
                  <button type="button" className="admin-icon-action" aria-label={`Editar ${displayName(item, catalog)}`} onClick={() => edit(item)}><Pencil size={17} /></button>
                  <button type="button" className="admin-icon-action danger" aria-label={`Excluir ${displayName(item, catalog)}`} onClick={() => void remove(item)}><Trash2 size={17} /></button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function displayName(item: CatalogItem, catalog: CatalogSection): string {
  return catalog === 'experiences' ? (item as Experience).company : (item as Technology | Service).name
}

function itemDetail(item: CatalogItem, catalog: CatalogSection): string {
  if (catalog === 'technologies') return (item as Technology).category
  if (catalog === 'services') return (item as Service).description
  const experience = item as Experience
  return `${experience.position} · ${experience.current ? 'Atual' : experience.endDate ?? 'Sem data final'}`
}
