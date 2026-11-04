import { useState } from 'react'
import { Link } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import api from '../api/api.js'
import { quitarCaso } from '../features/casosSlice.js'
import { ETIQUETAS_DIFICULTAD } from '../utils/constantes.js'
import GenerarCasoIA from '../components/admin/GenerarCasoIA.jsx'

const AdminPage = () => {
  const dispatch = useDispatch()
  const casos = useSelector((state) => state.casos.items)
  const [ocupado, setOcupado] = useState(null)
  const [error, setError] = useState('')

  const publicados = casos.filter((caso) => caso.estado === 'publicado').length
  const borradores = casos.length - publicados

  const eliminar = async (caso) => {
    if (!window.confirm(`¿Eliminar "${caso.titulo}"? No se puede deshacer.`)) return

    setOcupado(caso._id)
    setError('')
    try {
      await api.delete(`/casos/${caso._id}`)
      dispatch(quitarCaso(caso._id))
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo eliminar el caso.')
    } finally {
      setOcupado(null)
    }
  }

  return (
    <>
      <header className="panel__encabezado">
        <p className="inicio__eyebrow">Administración</p>
        <h1 className="panel__titulo">Casos</h1>
        <p className="panel__bajada">
          {publicados} publicados · {borradores} en borrador
        </p>
      </header>

        <GenerarCasoIA />

      {error && (
        <p className="auth__error" role="alert">
          {error}
        </p>
      )}

      {casos.length === 0 ? (
        <p className="panel__estado">Todavía no hay casos cargados.</p>
      ) : (
        <ul className="admin__lista">
          {casos.map((caso) => (
            <li key={caso._id} className="admin__fila">
              <div className="admin__datos">
                <h2 className="admin__titulo">{caso.titulo}</h2>
                <p className="admin__detalle">
                  {caso.ubicacion} · {ETIQUETAS_DIFICULTAD[caso.dificultad]}
                </p>
              </div>

              <span className={`admin__estado admin__estado--${caso.estado}`}>
                {caso.estado === 'publicado' ? 'Publicado' : 'Borrador'}
              </span>

              <div className="admin__acciones">
                <Link to={`/dashboard/admin/casos/${caso._id}`} className="btn">
                  Editar
                </Link>
                <button
                  type="button"
                  className="panel__salir"
                  onClick={() => eliminar(caso)}
                  disabled={ocupado === caso._id}
                >
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default AdminPage