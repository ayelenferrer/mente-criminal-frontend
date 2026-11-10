import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { joiResolver } from '@hookform/resolvers/joi'
import api from '../../api/api.js'
import { guardarInvestigaciones } from '../../features/investigacionesSlice.js'
import { esquemaAlta } from '../../validators/investigaciones.validators.js'
import { LIMITE_PLUS } from '../../utils/constantes.js'

const AltaInvestigacion = () => {
  const [mensajeError, setMensajeError] = useState('')
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const plan = useSelector((state) => state.auth.usuario?.plan)
  const usadas = useSelector((state) => state.investigaciones.usadas)
  const casos = useSelector((state) => state.casos.items)
  const investigaciones = useSelector((state) => state.investigaciones.items)

  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    resolver: joiResolver(esquemaAlta),
    mode: 'onChange',
    defaultValues: {
      caso: '',
    },
  })

  const limiteAlcanzado = plan === 'plus' && usadas >= LIMITE_PLUS

  // Solo los casos que el jugador todavía no empezó (los que ya tiene se continúan desde "Casos")
  const casosNuevos = casos.filter(
    (caso) => !investigaciones.some((investigacion) => investigacion.caso === caso._id),
  )

  const onSubmit = async (datos) => {
    setMensajeError('')

    try {
      const respuesta = await api.post('/investigaciones', datos)

      // Volvemos a pedir la lista para que todo el dashboard se actualice
      const lista = await api.get('/investigaciones', { params: { limit: 50 } })
      dispatch(guardarInvestigaciones(lista.data))

      // Y vamos directo a jugar el caso
      navigate(`/dashboard/investigaciones/${respuesta.data.investigacionGuardada._id}`)
    } catch (error) {
      setMensajeError(
        error.response?.data?.message ||
          'No se pudo iniciar la investigación. Intentá nuevamente.',
      )
    }
  }

  if (limiteAlcanzado) {
    return (
      <section className="panel__tarjeta">
        <h2 className="panel__tarjeta-titulo">Nueva investigación</h2>
        <p className="panel__texto">
          Usaste las {LIMITE_PLUS} investigaciones de tu plan. Pasate a premium para seguir
          investigando.
        </p>
        <Link to="/dashboard/plan" className="btn admin__btn">
          Ver planes
        </Link>
      </section>
    )
  }

  // No hay ningún caso publicado
  if (casos.length === 0) {
    return (
      <section className="panel__tarjeta">
        <h2 className="panel__tarjeta-titulo">Nueva investigación</h2>
        <p className="panel__texto">Todavía no hay casos publicados para investigar.</p>
      </section>
    )
  }

  // Hay casos, pero el jugador ya los empezó todos
  if (casosNuevos.length === 0) {
    return (
      <section className="panel__tarjeta">
        <h2 className="panel__tarjeta-titulo">Nueva investigación</h2>
        <p className="panel__texto">
          Ya empezaste todos los casos publicados. Podés seguir tus investigaciones mientras
          llegan casos nuevos.
        </p>
        <Link to="/dashboard/investigaciones" className="btn admin__btn">
          Ver mis investigaciones
        </Link>
      </section>
    )
  }

  return (
    <section className="panel__tarjeta">
      <h2 className="panel__tarjeta-titulo">Nueva investigación</h2>
      <p className="panel__texto">
        Elegí un caso y empezá a investigar, o{' '}
        <Link to="/dashboard/casos" className="panel__enlace">
          mirá todos los casos
        </Link>
        .
      </p>

      <form className="panel__form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="panel__campo">
          <label htmlFor="caso">Caso a investigar</label>
          <select id="caso" {...register('caso')}>
            <option value="">Elegí un caso</option>
            {casosNuevos.map((caso) => (
              <option key={caso._id} value={caso._id}>
                {caso.titulo}
              </option>
            ))}
          </select>
          {errors.caso && <p className="auth__campo-error">{errors.caso.message}</p>}
        </div>

        {mensajeError && (
          <p className="auth__error" role="alert">
            {mensajeError}
          </p>
        )}

        <button type="submit" className="btn" disabled={!isValid || isSubmitting}>
          {isSubmitting ? 'Abriendo el expediente...' : 'Empezar a investigar'}
        </button>
      </form>
    </section>
  )
}

export default AltaInvestigacion