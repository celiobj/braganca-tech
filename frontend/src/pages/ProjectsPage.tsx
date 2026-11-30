import { useMemo, useState } from 'react'
import { ArrowUpRight, FolderOpen } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageIntro } from '../components/PageIntro'
import { ProjectCard } from '../components/ProjectCard'
import { ErrorMessage, LoadingMessage } from '../components/ResourceMessage'
import { useResource } from '../hooks/useResource'
import { usePageMeta } from '../hooks/usePageMeta'
import { getProjects, getTechnologies } from '../services/api'
import { filterProjects } from '../utils/filterProjects'

export function ProjectsPage() {
  const projects = useResource(getProjects)
  const technologies = useResource(getTechnologies)
  const [category, setCategory] = useState('all')
  const [technologyId, setTechnologyId] = useState<number | null>(null)
  usePageMeta(
    'Projetos',
    'Explore projetos e soluções desenvolvidos pela Bragança Tech.',
  )

  const categories = useMemo(() => {
    if (projects.status !== 'success') return []
    return Array.from(new Set(
      projects.data.map((project) => project.category).filter((value): value is string => Boolean(value)),
    ))
  }, [projects])

  const filteredProjects = projects.status === 'success'
    ? filterProjects(projects.data, category, technologyId)
    : []

  return (
    <div className="page-shell">
      <div className="container">
        <PageIntro
          eyebrow="Portfólio"
          title="Projetos que resolvem problemas de verdade."
          description="Conheça soluções e experiências que demonstram como a tecnologia pode gerar valor para pessoas e negócios."
        />
        {projects.status === 'loading' && <LoadingMessage label="Carregando portfólio..." />}
        {projects.status === 'error' && <ErrorMessage message={projects.message} />}
        {projects.status === 'success' && (
          <>
            <div className="project-filters" aria-label="Filtros de projetos">
              <div className="filter-chips" role="group" aria-label="Filtrar por categoria">
                <button
                  type="button"
                  className={category === 'all' ? 'filter-chip selected' : 'filter-chip'}
                  aria-pressed={category === 'all'}
                  onClick={() => setCategory('all')}
                >
                  Todos
                </button>
                {categories.map((item) => (
                  <button
                    type="button"
                    className={category === item ? 'filter-chip selected' : 'filter-chip'}
                    aria-pressed={category === item}
                    key={item}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <label className="select-label">
                <span>Tecnologia</span>
                <select
                  value={technologyId ?? ''}
                  onChange={(event) => setTechnologyId(
                    event.target.value ? Number(event.target.value) : null,
                  )}
                  aria-label="Filtrar por tecnologia"
                >
                  <option value="">Todas</option>
                  {technologies.status === 'success' && technologies.data.map((technology) => (
                    <option key={technology.id} value={technology.id}>{technology.name}</option>
                  ))}
                </select>
              </label>
            </div>
            {technologies.status === 'error' && <ErrorMessage message={technologies.message} />}
            {filteredProjects.length > 0 ? (
              <div className="project-grid">
                {filteredProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            ) : (
              <div className="empty-panel">
                <span className="service-icon"><FolderOpen size={22} /></span>
                <h2>{projects.data.length === 0 ? 'Portfólio em construção' : 'Nenhum projeto encontrado'}</h2>
                <p>
                  {projects.data.length === 0
                    ? 'Estamos preparando esta vitrine. Os projetos serão publicados aqui quando estiverem cadastrados.'
                    : 'Tente selecionar outra categoria ou tecnologia.'}
                </p>
                {projects.data.length === 0 && (
                  <Link className="text-link" to="/contato">
                    Conheça nossos serviços <ArrowUpRight size={16} />
                  </Link>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
