import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="not-found-page">
      <span className="eyebrow">Erro 404</span>
      <h1>Esta página saiu do mapa.</h1>
      <p>O endereço pode ter mudado ou não existir.</p>
      <Link className="button button-primary" to="/"><ArrowLeft size={17} /> Voltar ao início</Link>
    </div>
  )
}
