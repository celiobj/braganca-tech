import { ArrowUpRight, Compass, Lightbulb, ShieldCheck, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ErrorMessage, LoadingMessage } from '../components/ResourceMessage'
import { useResource } from '../hooks/useResource'
import { usePageMeta } from '../hooks/usePageMeta'
import { getProfile } from '../services/api'

const principles = [
  { icon: Target, title: 'Foco no problema', text: 'Entendemos o contexto antes de escolher a tecnologia.' },
  { icon: Lightbulb, title: 'Soluções sob medida', text: 'Cada produto é desenhado para atender uma necessidade real.' },
  { icon: ShieldCheck, title: 'Qualidade e confiança', text: 'Boas práticas orientam cada decisão de engenharia.' },
  { icon: Compass, title: 'Evolução contínua', text: 'Sistemas preparados para crescer e mudar com o negócio.' },
]

export function AboutPage() {
  const profile = useResource(getProfile)
  usePageMeta(
    'Sobre a Bragança Tech',
    'Conheça a proposta de valor da Bragança Tech em desenvolvimento de software e engenharia de sistemas.',
  )

  return (
    <div className="page-shell">
      <div className="container">
        <section className="about-intro">
          <div className="about-heading">
            <span className="eyebrow">Sobre a Bragança Tech</span>
            <h1>Engenharia de software com propósito.</h1>
          </div>
          <div className="about-description">
            {profile.status === 'loading' && <LoadingMessage label="Carregando perfil institucional..." />}
            {profile.status === 'error' && <ErrorMessage message={profile.message} />}
            {profile.status === 'success' && (
              <>
                <p className="lead">{profile.data.about || profile.data.description}</p>
                <p>{profile.data.slogan}</p>
              </>
            )}
            <Link className="text-link" to="/contato">Vamos conversar <ArrowUpRight size={16} /></Link>
          </div>
        </section>

        <section className="about-banner" aria-label="Nossa abordagem">
          <div className="about-banner-mark">B<span>.</span></div>
          <div>
            <span className="eyebrow">Nossa proposta</span>
            <h2>Transformar desafios complexos em experiências digitais simples e confiáveis.</h2>
          </div>
          <div className="about-banner-lines" aria-hidden="true" />
        </section>

        <section className="section principles-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Como trabalhamos</span>
              <h2>Princípios que guiam cada entrega.</h2>
            </div>
          </div>
          <div className="principle-grid">
            {principles.map(({ icon: Icon, title, text }, index) => (
              <article className="principle-card" key={title}>
                <span className="service-icon"><Icon size={21} /></span>
                <span className="card-kicker">0{index + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
