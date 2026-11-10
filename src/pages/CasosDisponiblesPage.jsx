import { useState } from 'react'
import { Link } from 'react-router'
import { useSelector } from 'react-redux'
import TarjetaCaso from '../components/dashboard/TarjetaCaso.jsx'
import { ETIQUETAS_DIFICULTAD, LIMITE_PLUS } from '../utils/constantes.js'

const FILTROS = [
  { valor: '', texto: 'Todas' },
  ...Object.entries(ETIQUETAS_DIFICULTAD).map(([valor, texto]) => ({ valor, texto })),
]

const CasosDisponiblesPage = () => {
  const [dificultad, setDificultad] = useState('')
  const casos = useSelector((state) => state.casos.items)
  const investigaciones = useSelector((state) => state.investigaciones.items)
  const usadas = useSelector((state) => state.investigaciones.usadas)
  const plan = useSelector((state) => state.auth.usuario?.plan)

  const limiteAlcanzado = plan === 'plus' && usadas >= LIMITE_PLUS
  const visibles = dificultad ? casos.filter((caso) => caso.dificultad === dificultad) : casos
  const abiertos = casos.filter((caso) => caso.estado === 'publicado').length

  // Si ya hay una investigación de ese caso, la tarjeta ofrece continuarla
  const buscarInvestigacion = (idCaso) =>
    investigaciones.find((investigacion) => investigacion.caso === idCaso)

  return (
    <>
      <header className="panel__encabezado">
        <p className="inicio__eyebrow">Casos disponibles</p>
        <h1 className="panel__titulo">Elegí tu próximo caso</h1>
        <p className="panel__bajada">
          {abiertos} {abiertos === 1 ? 'caso abierto' : 'casos abiertos'} esperando
          un detective.
        </p>
      </header>

      {limiteAlcanzado && (
        <p className="panel__alerta catalogo__aviso" role="status">
          Usaste las {LIMITE_PLUS} investigaciones de tu plan. Podés seguir las que ya
          empezaste o <Link to="/dashboard/plan">pasarte a premium</Link> para abrir nuevas.
        </p>
      )}

      {casos.length === 0 ? (
        <p className="panel__vacio">Todavía no hay casos publicados. Volvé pronto.</p>
      ) : (
        <>
          <div className="panel__filtro" role="group" aria-label="Filtrar por dificultad">
            {FILTROS.map((opcion) => (
              <button
                key={opcion.valor || 'todas'}
                type="button"
                className="panel__chip"
                aria-pressed={dificultad === opcion.valor}
                onClick={() => setDificultad(opcion.valor)}
              >
                {opcion.texto}
              </button>
            ))}
          </div>

          {visibles.length === 0 ? (
            <p className="panel__vacio">No hay casos con esta dificultad.</p>
          ) : (
            <ul className="panel__fichas">
              {visibles.map((caso) => (
                <TarjetaCaso
                  key={caso._id}
                  caso={caso}
                  investigacion={buscarInvestigacion(caso._id)}
                  bloqueado={limiteAlcanzado}
                />
              ))}
            </ul>
          )}
        </>
      )}
    </>
  )
}

export default CasosDisponiblesPage
