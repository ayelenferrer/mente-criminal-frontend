import { useState } from 'react'
import { Link } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import { useForm, useWatch } from 'react-hook-form'
import { joiResolver } from '@hookform/resolvers/joi'
import api from '../../api/api.js'
import {
  quitarInvestigacion,
  reemplazarInvestigacion,
} from '../../features/investigacionesSlice.js'
import { esquemaNotas } from '../../validators/investigaciones.validators.js'
import {
  ETIQUETAS_DIFICULTAD,
  ETIQUETAS_ESTADO,
  MAX_PISTAS,
} from '../../utils/constantes.js'

const MAX_NOTAS = 500

const TarjetaInvestigacion = ({ investigacion, onEditada, onEliminada }) => {
  // 'ver', 'editar' o 'eliminar'
  const [modo, setModo] = useState('ver')
  const [mensajeError, setMensajeError] = useState('')
  const [eliminando, setEliminando] = useState(false)
  const dispatch = useDispatch()
  const plan = useSelector((state) => state.auth.usuario?.plan)
  const caso = useSelector((state) =>
    state.casos.items.find((c) => c._id === investigacion.caso),
  )

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isValid, isDirty, isSubmitting },
  } = useForm({
    resolver: joiResolver(esquemaNotas),
    mode: 'onChange',
    defaultValues: {
      notas: investigacion.notas,
    },
  })

  // Se actualiza mientras se escribe, para el contador de caracteres
  const notas = useWatch({ control, name: 'notas' })
  const largoNotas = notas?.length ?? 0

  const cancelar = () => {
    reset({ notas: investigacion.notas })
    setMensajeError('')
    setModo('ver')
  }

  const guardarNotas = async (datos) => {
    setMensajeError('')

    try {
      const respuesta = await api.patch(`/investigaciones/${investigacion._id}`, datos)
      const editada = respuesta.data.investigacionEditada

      dispatch(reemplazarInvestigacion(editada))
      onEditada(editada)
      reset({ notas: editada.notas })
      setModo('ver')
    } catch (error) {
      setMensajeError(
        error.response?.data?.message || 'No se pudieron guardar las notas.',
      )
    }
  }

  const eliminar = async () => {
    setMensajeError('')
    setEliminando(true)

    try {
      await api.delete(`/investigaciones/${investigacion._id}`)
      dispatch(quitarInvestigacion(investigacion._id))
      onEliminada()
    } catch (error) {
      setMensajeError(
        error.response?.data?.message || 'No se pudo eliminar la investigación.',
      )
      setEliminando(false)
    }
  }

  const fecha = new Date(investigacion.createdAt).toLocaleDateString('es-UY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  return (
    <li className="ficha">
      <div
        className="ficha__imagen"
        style={caso?.imagen ? { backgroundImage: `url(${caso.imagen})` } : undefined}
      >
        <span className={`ficha__estado ficha__estado--${investigacion.estado}`}>
          {ETIQUETAS_ESTADO[investigacion.estado]}
        </span>
      </div>

      <div className="ficha__cuerpo">
        <p className="ficha__meta">
          Exp. {investigacion._id.slice(-6).toUpperCase()} · {fecha}
        </p>
        <h3 className="ficha__titulo">{caso?.titulo ?? 'Caso no disponible'}</h3>
        {caso && (
          <p className="ficha__lugar">
            {caso.ubicacion} · {ETIQUETAS_DIFICULTAD[caso.dificultad]}
          </p>
        )}

        <dl className="ficha__datos">
          <div>
            <dt>Pistas</dt>
            <dd>
              {investigacion.pistasUsadas.length} / {MAX_PISTAS}
            </dd>
          </div>
          <div>
            <dt>Puntaje</dt>
            <dd>{investigacion.puntaje}</dd>
          </div>
        </dl>

        {modo === 'editar' ? (
          <form className="panel__form" onSubmit={handleSubmit(guardarNotas)} noValidate>
            <div className="panel__campo">
              <label htmlFor={`notas-${investigacion._id}`}>Notas del caso</label>
              <textarea id={`notas-${investigacion._id}`} rows="3" {...register('notas')} />
              <p
                className={`ficha__contador${largoNotas > MAX_NOTAS ? ' ficha__contador--excedido' : ''}`}
              >
                {largoNotas} / {MAX_NOTAS}
              </p>
              {errors.notas && (
                <p className="auth__campo-error">{errors.notas.message}</p>
              )}
            </div>

            <div className="ficha__acciones">
              <button
                type="submit"
                className="btn ficha__btn"
                disabled={!isValid || !isDirty || isSubmitting}
              >
                {isSubmitting ? 'Guardando...' : 'Guardar'}
              </button>
              <button type="button" className="ficha__btn-texto" onClick={cancelar}>
                Cancelar
              </button>
            </div>
          </form>
        ) : (
          <p className={`ficha__notas${investigacion.notas ? '' : ' ficha__notas--vacia'}`}>
            {investigacion.notas || 'Sin notas todavía.'}
          </p>
        )}

        {modo === 'eliminar' && (
          <div className="ficha__confirmar" role="alertdialog" aria-label="Confirmar eliminación">
            <p>
              ¿Eliminar este expediente?
              {plan === 'plus' && ' Va a seguir contando para el límite de tu plan.'}
            </p>
            <div className="ficha__acciones">
              <button
                type="button"
                className="ficha__btn-peligro"
                onClick={eliminar}
                disabled={eliminando}
              >
                {eliminando ? 'Eliminando...' : 'Sí, eliminar'}
              </button>
              <button
                type="button"
                className="ficha__btn-texto"
                onClick={() => setModo('ver')}
                disabled={eliminando}
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {mensajeError && (
          <p className="auth__error" role="alert">
            {mensajeError}
          </p>
        )}

        {modo === 'ver' && (
          <div className="ficha__acciones ficha__acciones--pie">
            <Link to={`/dashboard/investigaciones/${investigacion._id}`} className="btn ficha__btn">
              {investigacion.estado === 'en_curso' ? 'Investigar' : 'Ver resultado'}
            </Link>
            <button type="button" className="ficha__btn-texto" onClick={() => setModo('editar')}>
              Editar notas
            </button>
            <button
              type="button"
              className="ficha__btn-texto ficha__btn-texto--peligro"
              onClick={() => setModo('eliminar')}
            >
              Eliminar
            </button>
          </div>
        )}
      </div>
    </li>
  )
}

export default TarjetaInvestigacion
