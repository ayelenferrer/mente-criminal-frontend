import { useState } from 'react'
import { Link } from 'react-router'
import { useDispatch } from 'react-redux'
import api from '../../api/api.js'
import { quitarCaso, reemplazarCaso } from '../../features/casosSlice.js'
import { ETIQUETAS_DIFICULTAD } from '../../utils/constantes.js'

// Una fila de la lista de casos: publicar, editar y eliminar con confirmación en la propia fila
const FilaCaso = ({ caso, categoria }) => {
  const [confirmando, setConfirmando] = useState(false)
  // 'publicar', 'eliminar' o null
  const [ocupado, setOcupado] = useState(null)
  const [mensajeError, setMensajeError] = useState('')
  const dispatch = useDispatch()

  const esBorrador = caso.estado === 'borrador'

  const publicar = async () => {
    setMensajeError('')
    setOcupado('publicar')

    try {
      const respuesta = await api.patch(`/casos/${caso._id}/publicar`)
      dispatch(reemplazarCaso(respuesta.data.casoPublicado))
    } catch (error) {
      setMensajeError(error.response?.data?.message || 'No se pudo publicar el caso.')
    } finally {
      setOcupado(null)
    }
  }

  const eliminar = async () => {
    setMensajeError('')
    setOcupado('eliminar')

    try {
      await api.delete(`/casos/${caso._id}`)
      dispatch(quitarCaso(caso._id))
    } catch (error) {
      setMensajeError(error.response?.data?.message || 'No se pudo eliminar el caso.')
      setOcupado(null)
    }
  }

  return (
    <li className="admin__fila">
      <div>
        <h2 className="admin__titulo">{caso.titulo}</h2>
        <p className="admin__detalle">
          {categoria?.nombre ?? 'Sin categoría'} · {caso.ubicacion} ·{' '}
          {ETIQUETAS_DIFICULTAD[caso.dificultad]}
        </p>
      </div>

      <span className={`admin__estado admin__estado--${caso.estado}`}>
        {esBorrador ? 'Borrador' : 'Publicado'}
      </span>

      {!confirmando && (
        <div className="admin__acciones">
          {esBorrador && (
            <button
              type="button"
              className="btn admin__btn"
              onClick={publicar}
              disabled={ocupado !== null}
            >
              {ocupado === 'publicar' ? 'Publicando...' : 'Publicar'}
            </button>
          )}
          <Link to={`/dashboard/admin/casos/${caso._id}`} className="admin__accion">
            Editar
          </Link>
          <button
            type="button"
            className="admin__accion admin__accion--peligro"
            onClick={() => setConfirmando(true)}
            disabled={ocupado !== null}
          >
            Eliminar
          </button>
        </div>
      )}

      {confirmando && (
        <div className="ficha__confirmar admin__confirmar" role="alertdialog" aria-label="Confirmar eliminación">
          <p>
            ¿Eliminar «{caso.titulo}»? Se borra para siempre y los jugadores ya no van a
            poder abrirlo.
          </p>
          <div className="ficha__acciones">
            <button
              type="button"
              className="ficha__btn-peligro"
              onClick={eliminar}
              disabled={ocupado === 'eliminar'}
            >
              {ocupado === 'eliminar' ? 'Eliminando...' : 'Sí, eliminar'}
            </button>
            <button
              type="button"
              className="ficha__btn-texto"
              onClick={() => setConfirmando(false)}
              disabled={ocupado === 'eliminar'}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {mensajeError && (
        <p className="auth__error admin__confirmar" role="alert">
          {mensajeError}
        </p>
      )}
    </li>
  )
}

export default FilaCaso
