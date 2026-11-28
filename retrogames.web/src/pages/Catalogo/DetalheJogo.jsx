import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { jogoApi } from '../../api/servicos'
import { obterMensagemErro } from '../../api/erros'
import { formatarPreco } from '../../lib/formato'
import { Carregando, MensagemErro } from '../../components/MensagensEstado'

function DetalheJogo() {
  const { id } = useParams()
  const [jogo, setJogo] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let ignorar = false
    setCarregando(true)
    setErro('')
    setJogo(null)

    jogoApi
      .buscarPorId(id)
      .then((dados) => {
        if (!ignorar) setJogo(dados)
      })
      .catch((e) => {
        if (!ignorar) setErro(obterMensagemErro(e))
      })
      .finally(() => {
        if (!ignorar) setCarregando(false)
      })

    return () => {
      ignorar = true
    }
  }, [id, tentativa])

  function renderizarConteudo() {
    if (carregando) {
      return <Carregando texto="Carregando jogo..." />
    }
    if (erro) {
      return (
        <MensagemErro mensagem={erro} aoTentarNovamente={() => setTentativa((t) => t + 1)} />
      )
    }
    if (!jogo) {
      return null
    }

    const esgotado = jogo.estoque === 0

    return (
      <div className="card">
        <div className="card-body">
          <span className="badge text-bg-secondary mb-2">{jogo.nomePlataforma}</span>
          <h1 className="h3 card-title">{jogo.nome}</h1>

          <dl className="row mb-3">
            <dt className="col-sm-3">Ano de lançamento</dt>
            <dd className="col-sm-9">{jogo.anoLancamento}</dd>

            <dt className="col-sm-3">Condição</dt>
            <dd className="col-sm-9">{jogo.descricaoCondicao}</dd>

            <dt className="col-sm-3">Gêneros</dt>
            <dd className="col-sm-9">{jogo.generos.map((g) => g.nome).join(', ')}</dd>

            <dt className="col-sm-3">Estoque</dt>
            <dd className="col-sm-9">
              {esgotado ? (
                <span className="badge text-bg-danger">Esgotado</span>
              ) : (
                `${jogo.estoque} unidade(s)`
              )}
            </dd>
          </dl>

          {jogo.descricao && <p className="card-text">{jogo.descricao}</p>}

          <p className="h4 mt-3">{formatarPreco(jogo.preco)}</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <Link to="/" className="btn btn-link px-0 mb-3">
        ← Voltar ao catálogo
      </Link>
      {renderizarConteudo()}
    </div>
  )
}

export default DetalheJogo