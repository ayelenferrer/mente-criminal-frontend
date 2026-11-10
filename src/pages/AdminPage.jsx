import { useState } from 'react'
import { Link } from 'react-router'
import { useSelector } from 'react-redux'
import FilaCaso from '../components/admin/FilaCaso.jsx'

const FILTROS = [
  { valor: '', texto: 'Todos' },
  { valor: 'publicado', texto: 'Publicados' },
  { valor: 'borrador', texto: 'Borradores' },
  { valor: 'archivado', texto: 'Archivados' },
]

// "1 publicado" / "3 publicados"
const contarTexto = (cantidad, singular, plural) =>
  `${cantidad} ${cantidad === 1 ? singular : plural}`

const AdminPage = () => {
  const [filtro, setFiltro] = useState('')
  const casos = useSelector((state) => state.casos.items)
  const categorias = useSelector((state) => state.categorias.items)

  const contar = (estado) => casos.filter((caso) => caso.estado === estado).length
  const visibles = filtro ? casos.filter((caso) => caso.estado === filtro) : casos

  // El caso guarda solo el id de su categoría: buscamos el nombre en la lista
  const buscarCategoria = (id) => categorias.find((categoria) => categoria._id === id)

  return (
    <>
      <header className="panel__encabezado admin__encabezado">
        <div>
          <p className="inicio__eyebrow">Administración</p>
          <h1 className="panel__titulo">Casos</h1>
          <p className="panel__bajada">
            {contarTexto(contar('publicado'), 'publicado', 'publicados')} ·{' '}
            {contarTexto(contar('borrador'), 'borrador', 'borradores')} ·{' '}
            {contarTexto(contar('archivado'), 'archivado', 'archivados')}
          </p>
        </div>
        <Link to="/dashboard/admin/nuevo" className="btn">
          Nuevo caso
        </Link>
      </header>

      {casos.length === 0 ? (
        <div className="panel__vacio admin__vacio">
          <p>Todavía no hay casos. Generá el primero con ayuda de la IA.</p>
          <Link to="/dashboard/admin/nuevo" className="btn">
            Crear el primer caso
          </Link>
        </div>
      ) : (
        <>
          <div className="panel__filtro" role="group" aria-label="Filtrar por estado">
            {FILTROS.map((opcion) => (
              <button
                key={opcion.valor || 'todos'}
                type="button"
                className="panel__chip"
                aria-pressed={filtro === opcion.valor}
                onClick={() => setFiltro(opcion.valor)}
              >
                {opcion.texto}
              </button>
            ))}
          </div>

          {visibles.length === 0 ? (
            <p className="panel__vacio">No hay casos con este estado.</p>
          ) : (
            <ul className="admin__lista">
              {visibles.map((caso) => (
                <FilaCaso key={caso._id} caso={caso} categoria={buscarCategoria(caso.categoria)} />
              ))}
            </ul>
          )}
        </>
      )}
    </>
  )
}

export default AdminPage