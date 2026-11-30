import { ArrowUpRight, Blocks, Braces, Code2, Lightbulb, Network, RefreshCw } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageIntro } from '../components/PageIntro'
import { ErrorMessage, LoadingMessage } from '../components/ResourceMessage'
import { useResource } from '../hooks/useResource'
import { usePageMeta } from '../hooks/usePageMeta'
import { getServices } from '../services/api'

const iconByName: Record<string, LucideIcon> = {
  code: Code2,
  api: Braces,
  architecture: Blocks,
  integration: Network,
  consulting: Lightbulb,
  modernization: RefreshCw,
}

export function ServicesPage() {
  const services = useResource(getServices)
  usePageMeta(
    'Serviços de tecnologia',
    'Desenvolvimento de software, APIs, arquitetura, integração, consultoria e modernização de aplicações.',
  )

  return (
    <div className="page-shell">
      <div className="container">
        <PageIntro
          eyebrow="Serviços"
          title="Soluções digitais para desafios reais."
          description="Da ideia à evolução contínua, combinamos engenharia, estratégia e tecnologia para criar soluções que fazem sentido para o seu negócio."
        />
        {services.status === 'loading' && <LoadingMessage label="Carregando serviços..." />}
        {services.status === 'error' && <ErrorMessage message={services.message} />}
        {services.status === 'success' && (
          services.data.length > 0 ? (
            <div className="service-grid service-grid-large">
              {services.data.map((service, index) => {
                const Icon = iconByName[service.icon ?? ''] ?? Code2
                return (
                  <article className="service-card" key={service.id}>
                    <span className="service-icon"><Icon size={22} /></span>
                    <span className="card-kicker">SERVIÇO 0{index + 1}</span>
                    <h2>{service.name}</h2>
                    <p>{service.description}</p>
                    <Link to="/contato" aria-label={`Conversar sobre ${service.name}`}>
                      Conversar sobre este serviço <ArrowUpRight size={16} />
                    </Link>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="empty-panel">
              <h2>Nenhum serviço disponível no momento.</h2>
              <p>Volte em breve ou entre em contato para conversar sobre sua necessidade.</p>
              <Link className="text-link" to="/contato">Entrar em contato <ArrowUpRight size={16} /></Link>
            </div>
          )
        )}
      </div>
    </div>
  )
}
