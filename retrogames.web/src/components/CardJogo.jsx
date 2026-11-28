import { Link } from 'react-router-dom'
import { formatarPreco } from '../lib/formato'

function CardJogo({ jogo }) {
  const esgotado = jogo.estoque === 0

  return (
    <div className="card h-100">
      <div className="card-body d-flex flex-column">
        <span className="badge text-bg-secondary align-self-start mb-2">
          {jogo.nomePlataforma}
        </span>
        <h2 className="card-title h5">{jogo.nome}</h2>
        <p className="card-text text-muted mb-1">
          {jogo.anoLancamento} · {jogo.descricaoCondicao}
        </p>
        <p className="card-text small mb-3">{jogo.nomesGeneros.join(', ')}</p>

        <div className="mt-auto">
          <p className="h5 mb-2">{formatarPreco(jogo.preco)}</p>
          {esgotado && <span className="badge text-bg-danger me-2">Esgotado</span>}
          <Link to={`/jogos/${jogo.id}`} className="btn btn-primary btn-sm">
            Ver detalhes
          </Link>
        </div>
      </div>
    </div>
  )
}

export default CardJogo