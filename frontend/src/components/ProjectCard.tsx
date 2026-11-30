import { ArrowUpRight, Code2, PanelsTopLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Project } from '../types/api'

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="project-card">
      <Link
        className="project-art-link"
        to={`/projetos/${project.id}`}
        aria-label={`Ver detalhes de ${project.title}`}
      >
        {project.imageUrl ? (
          <img
            className="project-image"
            src={project.imageUrl}
            alt={`Imagem do projeto ${project.title}`}
            loading="lazy"
          />
        ) : (
          <div className="project-art" aria-hidden="true">
            <PanelsTopLeft size={42} strokeWidth={1.3} />
            <span>BRAGANÇA TECH</span>
          </div>
        )}
      </Link>
      <div className="project-card-body">
        <div className="project-card-heading">
          <div>
            <span className="card-kicker">{project.category ?? 'Projeto'}</span>
            <h3>
              <Link to={`/projetos/${project.id}`}>{project.title}</Link>
            </h3>
          </div>
          <Link
            className="icon-link"
            to={`/projetos/${project.id}`}
            aria-label={`Abrir ${project.title}`}
          >
            <ArrowUpRight size={19} />
          </Link>
        </div>
        <p>{project.description}</p>
        {project.technologies.length > 0 && (
          <ul className="tag-list" aria-label="Tecnologias">
            {project.technologies.slice(0, 4).map((technology) => (
              <li key={technology.id}>
                <Code2 aria-hidden="true" size={13} />
                {technology.name}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}
