import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { joiResolver } from '@hookform/resolvers/joi'
import api from '../../api/api.js'
import { guardarInvestigaciones } from '../../features/investigacionesSlice.js'
import { esquemaAlta } from '../../validators/investigaciones.validators.js'
import { LIMITE_PLUS } from '../../utils/constantes.js'

const AltaInvestigacion = () => {
  const [mensajeError, setMensajeError] = useState('')
  const [mensajeExito, setMensajeExito] = useState('')
  const dispatch = useDispatch()
  const plan = useSelector((state) => state.auth.usuario?.plan)
  const usadas = useSelector((state) => state.investigaciones.usadas)
  const casos = useSelector((state) => state.casos.items)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    resolver: joiResolver(esquemaAlta),
    mode: 'onChange',
    defaultValues: {
      caso: '',
    },
  })

  const limiteAlcanzado = plan === 'plus' && usadas >= LIMITE_PLUS

  const onSubmit = async (datos) => {
    setMensajeError('')
    setMensajeExito('')

    try {
      await api.post('/investigaciones', datos)

      // Volvemos a pedir la lista para que todo el dashboard se actualice
      const respuesta = await api.get('/investigaciones', {
        params: { limit: 50 },
      })
      dispatch(guardarInvestigaciones(respuesta.data))

      reset()
      setMensajeExito('Investigación iniciada. ¡Suerte, detective!')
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
          No podés iniciar más investigaciones con tu plan actual. Pasate a
          premium para seguir investigando.
        </p>
      </section>
    )
  }

  if (casos.length === 0) {
    return (
      <section className="panel__tarjeta">
        <h2 className="panel__tarjeta-titulo">Nueva investigación</h2>
        <p className="panel__texto">Todavía no hay casos publicados para investigar.</p>
      </section>
    )
  }

  return (
    <section className="panel__tarjeta">
      <h2 className="panel__tarjeta-titulo">Nueva investigación</h2>
      <p className="panel__texto">
        Elegí un caso publicado y abrí un expediente nuevo.
      </p>

      <form className="panel__form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="panel__campo">
          <label htmlFor="caso">Caso a investigar</label>
          <select id="caso" {...register('caso')}>
            <option value="">Elegí un caso</option>
            {casos.map((caso) => (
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
        {mensajeExito && (
          <p className="panel__exito" role="status">
            {mensajeExito}
          </p>
        )}

        <button type="submit" className="btn" disabled={!isValid || isSubmitting}>
          {isSubmitting ? 'Iniciando...' : 'Iniciar investigación'}
        </button>
      </form>
    </section>
  )
}

export default AltaInvestigacion
