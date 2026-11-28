import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { generoApi, jogoApi, plataformaApi } from '../../api/servicos'
import { obterMensagemErro } from '../../api/erros'
import CardJogo from '../../components/CardJogo'
import Paginacao from '../../components/Paginacao'
import { Carregando, EstadoVazio, MensagemErro } from '../../components/MensagensEstado'

const TAMANHO_PAGINA = 12

function Catalogo() {
  const [parametros, setParametros] = useSearchParams()
  const busca = parametros.get('busca') ?? ''
  const idPlataforma = parametros.get('idPlataforma') ?? ''
  const idGenero = parametros.get('idGenero') ?? ''
  const pagina = Number(parametros.get('pagina')) || 1

  const [plataformas, setPlataformas] = useState([])
  const [generos, setGeneros] = useState([])
  const [resultado, setResultado] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [tentativa, setTentativa] = useState(0)

  // As listas dos filtros carregam uma vez só.
  useEffect(() => {
    Promise.all([plataformaApi.listar(), generoApi.listar()])
      .then(([listaPlataformas, listaGeneros]) => {
        setPlataformas(listaPlataformas)
        setGeneros(listaGeneros)
      })
      .catch(() => {
        // Sem as listas, os filtros ficam vazios; o erro da listagem de jogos já avisa o usuário.
      })
  }, [])

  // Os jogos recarregam sempre que um filtro da URL muda.
  useEffect(() => {
    let ignorar = false
    setCarregando(true)
    setErro('')

    const filtros = { pagina, tamanhoPagina: TAMANHO_PAGINA }
    if (busca) filtros.busca = busca
    if (idPlataforma) filtros.idPlataforma = idPlataforma
    if (idGenero) filtros.idGenero = idGenero

    jogoApi
      .listar(filtros)
      .then((dados) => {
        if (!ignorar) setResultado(dados)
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
  }, [busca, idPlataforma, idGenero, pagina, tentativa])

  function atualizarFiltro(nome, valor) {
    const novos = new URLSearchParams(parametros)
    if (valor) {
      novos.set(nome, valor)
    } else {
      novos.delete(nome)
    }
    novos.delete('pagina')
    setParametros(novos)
  }

  function aoBuscar(evento) {
    evento.preventDefault()
    const texto = new FormData(evento.currentTarget).get('busca').trim()
    atualizarFiltro('busca', texto)
  }

  function mudarPagina(novaPagina) {
    const novos = new URLSearchParams(parametros)
    novos.set('pagina', novaPagina)
    setParametros(novos)
    window.scrollTo(0, 0)
  }

  function limparFiltros() {
    setParametros({})
  }

  function renderizarResultado() {
    if (carregando) {
      return <Carregando texto="Carregando jogos..." />
    }
    if (erro) {
      return (
        <MensagemErro mensagem={erro} aoTentarNovamente={() => setTentativa((t) => t + 1)} />
      )
    }
    if (!resultado || resultado.itens.length === 0) {
      return (
        <EstadoVazio titulo="Nenhum jogo encontrado">
          <p>Tente outra busca ou remova os filtros.</p>
          <button type="button" className="btn btn-outline-secondary" onClick={limparFiltros}>
            Limpar filtros
          </button>
        </EstadoVazio>
      )
    }
    return (
      <>
        <p className="text-muted">{resultado.totalItens} jogo(s) encontrado(s)</p>
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xl-4 g-3">
          {resultado.itens.map((jogo) => (
            <div className="col" key={jogo.id}>
              <CardJogo jogo={jogo} />
            </div>
          ))}
        </div>
        <Paginacao
          pagina={resultado.pagina}
          totalPaginas={resultado.totalPaginas}
          aoMudar={mudarPagina}
        />
      </>
    )
  }

  return (
    <div>
      <h1 className="h3 mb-3">Catálogo</h1>

      <div className="row g-2 mb-4">
        <form className="col-12 col-lg-6" onSubmit={aoBuscar} key={busca}>
          <div className="input-group">
            <input
              type="search"
              name="busca"
              className="form-control"
              placeholder="Buscar jogo pelo nome"
              aria-label="Buscar jogo pelo nome"
              defaultValue={busca}
            />
            <button type="submit" className="btn btn-primary">
              Buscar
            </button>
          </div>
        </form>

        <div className="col-6 col-lg-3">
          <select
            className="form-select"
            aria-label="Filtrar por plataforma"
            value={idPlataforma}
            onChange={(e) => atualizarFiltro('idPlataforma', e.target.value)}
          >
            <option value="">Todas as plataformas</option>
            {plataformas.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
          </select>
        </div>

        <div className="col-6 col-lg-3">
          <select
            className="form-select"
            aria-label="Filtrar por gênero"
            value={idGenero}
            onChange={(e) => atualizarFiltro('idGenero', e.target.value)}
          >
            <option value="">Todos os gêneros</option>
            {generos.map((g) => (
              <option key={g.id} value={g.id}>
                {g.nome}
              </option>
            ))}
          </select>
        </div>
      </div>

      {renderizarResultado()}
    </div>
  )
}

export default Catalogo