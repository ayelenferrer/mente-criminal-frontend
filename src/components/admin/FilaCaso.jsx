import { useState } from 'react'
import { Link } from 'react-router'
import { useDispatch } from 'react-redux'
import api from '../../api/api.js'
import { quitarCaso, reemplazarCaso } from '../../features/casosSlice.js'
import { ETIQUETAS_DIFICULTAD, ETIQUETAS_ESTADO_CASO } from '../../utils/constantes.js'

// La acción de estado que corresponde a cada caso: a qué endpoint va y qué dice el botón.
// Desarchivar usa el mismo endpoint que publicar: el caso vuelve a estar publicado
const ACCION_POR_ESTADO = {
  borrador: { ruta: 'publicar', texto: 'Publicar', procesando: 'Publicando...' },
  publicado: { ruta: 'archivar', texto: 'Archivar', procesando: 'Archivando...' },
  archivado: { ruta: 'publicar', texto: 'Desarchivar', procesando: 'Desarchivando...' },
}

// Una fila de la lista de casos: cambiar el estado, editar y eliminar con confirmación
const FilaCaso = ({ caso, categoria }) => {
  const [confirmando, setConfirmando] = useState(false)
  // 'estado', 'eliminar' o null
  const [ocupado, setOcupado] = useState(null)
  const [mensajeError, setMensajeError] = useState('')
  const dispatch = useDispatch()

  const accion = ACCION_POR_ESTADO[caso.estado]
  // Un publicado no se elimina: en el lugar de "Eliminar" va "Archivar"
  const esPublicado = caso.estado === 'publicado'

  const cambiarEstado = async () => {
    setMensajeError('')
    setOcupado('estado')

    try {
      const respuesta = await api.patch(`/casos/${caso._id}/${accion.ruta}`)
      // publicar responde casoPublicado; archivar, casoArchivado
      dispatch(reemplazarCaso(respuesta.data.casoPublicado ?? respuesta.data.casoArchivado))
    } catch (error) {
      setMensajeError(
        error.response?.data?.message || 'No se pudo cambiar el estado del caso.',
      )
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
      // Por ejemplo, 409 si el caso ya tiene investigaciones de jugadores
      setMensajeError(error.response?.data?.message || 'No se pudo eliminar el caso.')
      setConfirmando(false)
      setOcupado(null)
    }
  }

  return (
    <li className="admin__fila admin__fila--caso">
      <div>
        <h2 className="admin__titulo">{caso.titulo}</h2>
        <p className="admin__detalle">
          {categoria?.nombre ?? 'Sin categoría'} · {caso.ubicacion} ·{' '}
          {ETIQUETAS_DIFICULTAD[caso.dificultad]}
        </p>
      </div>

      <span className={`admin__estado admin__estado--${caso.estado}`}>
        {ETIQUETAS_ESTADO_CASO[caso.estado]}
      </span>

      {!confirmando && (
        <div className="admin__acciones">
          {accion && !esPublicado && (
            <button
              type="button"
              className="btn admin__btn"
              onClick={cambiarEstado}
              disabled={ocupado !== null}
            >
              {ocupado === 'estado' ? accion.procesando : accion.texto}
            </button>
          )}
          <Link to={`/dashboard/admin/casos/${caso._id}`} className="admin__accion">
            Editar
          </Link>
          {esPublicado ? (
            <button
              type="button"
              className="btn admin__btn btn--peligro"
              onClick={cambiarEstado}
              disabled={ocupado !== null}
            >
              {ocupado === 'estado' ? accion.procesando : accion.texto}
            </button>
          ) : (
            <button
              type="button"
              className="admin__accion admin__accion--peligro"
              onClick={() => setConfirmando(true)}
              disabled={ocupado !== null}
            >
              Eliminar
            </button>
          )}
        </div>
      )}

      {confirmando && (
        <div className="ficha__confirmar admin__confirmar" role="alertdialog" aria-label="Confirmar eliminación">
          <p>
            ¿Eliminar «{caso.titulo}»? Se borra para siempre.
            {caso.estado === 'archivado' &&
              ' Si algún jugador ya lo está investigando, no se va a poder eliminar.'}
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