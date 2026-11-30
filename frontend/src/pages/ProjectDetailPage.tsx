import { useCallback } from 'react'
import { ArrowLeft, ArrowUpRight, Code2, Globe2 } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { ErrorMessage, LoadingMessage } from '../components/ResourceMessage'
import { useResource } from '../hooks/useResource'
import { usePageMeta } from '../hooks/usePageMeta'
import { getProject } from '../services/api'

export function ProjectDetailPage() {
  const { id } = useParams()
  const projectId = Number(id)
  const loadProject = useCallback(
    (signal: AbortSignal) => getProject(projectId, signal),
    [projectId],
  )
  const project = useResource(loadProject)
  const title = project.status === 'success' ? project.data.title : 'Detalhes do projeto'
  const description = project.status === 'success'
    ? project.data.description
    : 'Detalhes de projetos da Bragança Tech.'
  usePageMeta(title, description)

  return (
    <div className="page-shell">
      <div className="container project-detail">
        <Link className="back-link" to="/projetos"><ArrowLeft size={16} /> Voltar ao portfólio</Link>
        {project.status === 'loading' && <LoadingMessage label="Carregando projeto..." />}
        {project.status === 'error' && (
          <div className="detail-error">
            <ErrorMessage message={project.message} />
            <Link className="button button-secondary" to="/projetos">Ver todos os projetos</Link>
          </div>
        )}
        {project.status === 'success' && (
          <>
            <header className="detail-heading">
              <span className="eyebrow">{project.data.category ?? 'Projeto'}</span>
              <h1>{project.data.title}</h1>
              <p>{project.data.description}</p>
            </header>
            {project.data.imageUrl ? (
              <img className="detail-image" src={project.data.imageUrl} alt={`Imagem do projeto ${project.data.title}`} />
            ) : (
              <div className="detail-art" role="img" aria-label={`Apresentação visual de ${project.data.title}`}>
                <span className="detail-art-monogram">B.</span>
                <span className="detail-art-caption">BRAGANÇA TECH / PORTFÓLIO</span>
              </div>
            )}
            <div className="detail-content">
              <article>
                <span className="eyebrow">Sobre o projeto</span>
                <p className="detail-description">
                  {project.data.detailedDescription || project.data.description}
                </p>
              </article>
              <aside className="detail-sidebar">
                {project.data.technologies.length > 0 && (
                  <div>
                    <h2>Tecnologias</h2>
                    <ul className="tag-list">
                      {project.data.technologies.map((technology) => (
                        <li key={technology.id}>{technology.name}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="detail-links">
                  {project.data.githubUrl && (
                    <a href={project.data.githubUrl} target="_blank" rel="noreferrer">
                      <Code2 size={17} /> GitHub <ArrowUpRight size={15} />
                    </a>
                  )}
                  {project.data.demoUrl && (
                    <a href={project.data.demoUrl} target="_blank" rel="noreferrer">
                      <Globe2 size={17} /> Demonstração <ArrowUpRight size={15} />
                    </a>
                  )}
                </div>
              </aside>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
