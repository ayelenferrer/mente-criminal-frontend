import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useDispatch } from 'react-redux'
import api from '../../api/api.js'
import { guardarInvestigaciones } from '../../features/investigacionesSlice.js'
import { ETIQUETAS_DIFICULTAD, ETIQUETAS_ESTADO } from '../../utils/constantes.js'

// Un caso del catálogo. Si el jugador ya lo está investigando, lo lleva a su investigación
const TarjetaCaso = ({ caso, investigacion, bloqueado }) => {
  const [iniciando, setIniciando] = useState(false)
  const [mensajeError, setMensajeError] = useState('')
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const investigar = async () => {
    setMensajeError('')
    setIniciando(true)

    try {
      const respuesta = await api.post('/investigaciones', { caso: caso._id })

      // Actualizamos la lista para que el resto del dashboard la cuente
      const lista = await api.get('/investigaciones', { params: { limit: 50 } })
      dispatch(guardarInvestigaciones(lista.data))

      navigate(`/dashboard/investigaciones/${respuesta.data.investigacionGuardada._id}`)
    } catch (error) {
      setMensajeError(
        error.response?.data?.message || 'No se pudo iniciar la investigación.',
      )
      setIniciando(false)
    }
  }

  return (
    <li className="ficha">
      <div
        className="ficha__imagen"
        style={caso.imagen ? { backgroundImage: `url(${caso.imagen})` } : undefined}
      >
        <span className={`ficha__estado catalogo__dificultad--${caso.dificultad}`}>
          {ETIQUETAS_DIFICULTAD[caso.dificultad]}
        </span>
      </div>

      <div className="ficha__cuerpo">
        <h3 className="ficha__titulo catalogo__titulo">{caso.titulo}</h3>
        <p className="ficha__lugar">{caso.ubicacion}</p>
        <p className="catalogo__intro">{caso.introduccion}</p>

        {mensajeError && (
          <p className="auth__error" role="alert">
            {mensajeError}
          </p>
        )}

        <div className="ficha__acciones ficha__acciones--pie">
          {investigacion ? (
            <>
              <Link
                to={`/dashboard/investigaciones/${investigacion._id}`}
                className="btn admin__btn"
              >
                {investigacion.estado === 'en_curso' ? 'Continuar' : 'Ver resultado'}
              </Link>
              <span className={`catalogo__estado ficha__estado--${investigacion.estado}`}>
                {ETIQUETAS_ESTADO[investigacion.estado]}
              </span>
            </>
          ) : (
            <button
              type="button"
              className="btn admin__btn"
              onClick={investigar}
              disabled={bloqueado || iniciando}
            >
              {iniciando ? 'Abriendo el expediente...' : 'Investigar'}
            </button>
          )}
        </div>
      </div>
    </li>
  )
}

export default TarjetaCaso
