import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Blocks,
  Braces,
  Code2,
  Layers3,
  Network,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProjectCard } from '../components/ProjectCard'
import { ErrorMessage, LoadingMessage } from '../components/ResourceMessage'
import { useResource } from '../hooks/useResource'
import { usePageMeta } from '../hooks/usePageMeta'
import { getFeaturedProjects, getProfile, getServices } from '../services/api'

const serviceIcons = [Code2, Braces, Layers3]

export function HomePage() {
  const profile = useResource(getProfile)
  const services = useResource(getServices)
  const projects = useResource(getFeaturedProjects)
  usePageMeta(
    'Soluções digitais com engenharia',
    'Desenvolvimento de software, APIs e arquitetura de sistemas para transformar desafios em oportunidades.',
  )

  return (
    <>
      <section className="home-hero">
        <div className="hero-glow hero-glow-one" />
        <div className="hero-glow hero-glow-two" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow hero-eyebrow">
              <span className="eyebrow-dot" />
              Software Engineering &amp; Digital Solutions
            </div>
            <h1>
              Tecnologia que transforma <span>ideias em soluções.</span>
            </h1>
            {profile.status === 'loading' && <LoadingMessage label="Carregando apresentação institucional..." />}
            {profile.status === 'success' && (
              <p>{profile.data.description || profile.data.about}</p>
            )}
            <div className="hero-actions">
              <Link className="button button-primary" to="/projetos">
                Conheça nossos projetos <ArrowUpRight size={17} />
              </Link>
              <Link className="button button-quiet" to="/contato">
                Entre em contato <ArrowRight size={17} />
              </Link>
            </div>
            <div className="hero-note">
              <Sparkles aria-hidden="true" size={16} />
              Engenharia bem pensada. Produtos feitos para evoluir.
            </div>
            {profile.status === 'error' && <ErrorMessage message={profile.message} />}
          </div>
          <div className="hero-visual" role="img" aria-label="Ilustração de arquitetura de software">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit orbit-three" />
            <div className="visual-center">
              <span className="visual-center-mark">B</span>
              <span>BUILD WITH PURPOSE</span>
            </div>
            <div className="visual-chip chip-top"><Code2 size={17} /> Software</div>
            <div className="visual-chip chip-right"><Network size={17} /> Integração</div>
            <div className="visual-chip chip-bottom"><Blocks size={17} /> Arquitetura</div>
            <div className="visual-chip chip-left"><Braces size={17} /> Engenharia</div>
            <div className="visual-decoration decoration-one" />
            <div className="visual-decoration decoration-two" />
          </div>
        </div>
        <a className="scroll-cue" href="#services">
          <span>Explore</span><ArrowDown size={15} />
        </a>
      </section>

      <section className="section section-services" id="services">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">O que fazemos</span>
              <h2>Tecnologia alinhada ao seu próximo passo.</h2>
            </div>
            <Link className="text-link" to="/servicos">
              Todos os serviços <ArrowUpRight size={16} />
            </Link>
          </div>
          {services.status === 'loading' && <LoadingMessage label="Carregando serviços..." />}
          {services.status === 'error' && <ErrorMessage message={services.message} />}
          {services.status === 'success' && (
            <div className="service-grid">
              {services.data.slice(0, 3).map((service, index) => {
                const Icon = serviceIcons[index % serviceIcons.length]
                return (
                  <article className="service-card" key={service.id}>
                    <span className="service-icon"><Icon size={22} /></span>
                    <span className="card-kicker">0{index + 1}</span>
                    <h3>{service.name}</h3>
                    <p>{service.description}</p>
                    <Link to="/servicos" aria-label={`Saiba mais sobre ${service.name}`}>
                      <ArrowUpRight size={18} />
                    </Link>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>

      <section className="section section-projects">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Portfólio</span>
              <h2>Ideias que ganham vida.</h2>
            </div>
            <Link className="text-link" to="/projetos">
              Explorar projetos <ArrowUpRight size={16} />
            </Link>
          </div>
          {projects.status === 'loading' && <LoadingMessage label="Carregando projetos em destaque..." />}
          {projects.status === 'error' && <ErrorMessage message={projects.message} />}
          {projects.status === 'success' && (
            projects.data.length > 0 ? (
              <div className="project-grid">
                {projects.data.slice(0, 3).map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            ) : (
              <div className="empty-panel">
                <span className="service-icon"><Layers3 size={22} /></span>
                <h3>Novos projetos em breve</h3>
                <p>Estamos preparando esta vitrine. Enquanto isso, conheça nossos serviços.</p>
                <Link className="text-link" to="/servicos">Ver serviços <ArrowRight size={16} /></Link>
              </div>
            )
          )}
        </div>
      </section>

      <section className="cta-section">
        <div className="container cta-panel">
          <div>
            <span className="eyebrow">Vamos construir juntos?</span>
            <h2>Seu próximo projeto começa com uma conversa.</h2>
          </div>
          <Link className="button button-primary" to="/contato">
            Fale com a gente <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>
    </>
  )
}
