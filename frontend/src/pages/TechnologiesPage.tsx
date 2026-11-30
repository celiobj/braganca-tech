import { ArrowUpRight, Braces, Code2, Database, Server, Workflow } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageIntro } from '../components/PageIntro'
import { ErrorMessage, LoadingMessage } from '../components/ResourceMessage'
import { useResource } from '../hooks/useResource'
import { usePageMeta } from '../hooks/usePageMeta'
import { getTechnologies } from '../services/api'

const categoryIcons: Record<string, LucideIcon> = {
  backend: Server,
  frontend: Code2,
  'banco de dados': Database,
  infraestrutura: Workflow,
}

export function TechnologiesPage() {
  const technologies = useResource(getTechnologies)
  usePageMeta(
    'Tecnologias',
    'Conheça as tecnologias utilizadas pela Bragança Tech em desenvolvimento, dados e infraestrutura.',
  )

  const categories = technologies.status === 'success'
    ? Array.from(new Set(technologies.data.map((technology) => technology.category)))
    : []

  return (
    <div className="page-shell">
      <div className="container">
        <PageIntro
          eyebrow="Tecnologias"
          title="As ferramentas certas para cada desafio."
          description="Escolhemos tecnologias de acordo com o contexto, os objetivos e a evolução esperada de cada solução."
        />
        {technologies.status === 'loading' && <LoadingMessage label="Carregando tecnologias..." />}
        {technologies.status === 'error' && <ErrorMessage message={technologies.message} />}
        {technologies.status === 'success' && (
          categories.length > 0 ? (
            <div className="technology-categories">
              {categories.map((category) => {
                const Icon = categoryIcons[category.toLowerCase()] ?? Braces
                return (
                  <section className="technology-group" key={category}>
                    <div className="technology-group-heading">
                      <span className="service-icon"><Icon size={21} /></span>
                      <div>
                        <span className="card-kicker">STACK</span>
                        <h2>{category}</h2>
                      </div>
                    </div>
                    <ul className="technology-list">
                      {technologies.data
                        .filter((technology) => technology.category === category)
                        .map((technology) => (
                          <li key={technology.id}>
                            <span className="technology-symbol"><Code2 size={17} /></span>
                            <span>{technology.name}</span>
                            <ArrowUpRight aria-hidden="true" size={15} />
                          </li>
                        ))}
                    </ul>
                  </section>
                )
              })}
            </div>
          ) : (
            <div className="empty-panel">
              <h2>As tecnologias serão apresentadas em breve.</h2>
              <p>Não exibimos níveis ou certificações sem dados cadastrados.</p>
              <Link className="text-link" to="/contato">Fale com a gente <ArrowUpRight size={16} /></Link>
            </div>
          )
        )}
      </div>
    </div>
  )
}
