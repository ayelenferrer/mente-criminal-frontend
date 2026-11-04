import { useState } from 'react'
import { Link } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { joiResolver } from '@hookform/resolvers/joi'
import api from '../../api/api.js'
import { agregarCaso } from '../../features/casosSlice.js'
import { esquemaGenerarCaso } from '../../validators/casos.validators.js'
import { ETIQUETAS_DIFICULTAD } from '../../utils/constantes.js'

// Temas de ejemplo: al tocarlos completan el campo
const IDEAS = [
  'Un robo en un museo durante una tormenta',
  'Un envenenamiento en una cena familiar',
  'La desaparición de un músico antes del show',
  'Un incendio sospechoso en una bodega',
]

// La IA arma el caso completo y lo guarda como borrador
const GenerarCasoIA = () => {
  const dispatch = useDispatch()
  const categorias = useSelector((state) => state.categorias.items)
  const [mensajeError, setMensajeError] = useState('')
  const [casoNuevo, setCasoNuevo] = useState(null)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    resolver: joiResolver(esquemaGenerarCaso),
    mode: 'onChange',
    defaultValues: { categoria: '', dificultad: '', tema: '' },
  })

  const onSubmit = async (datos) => {
    setMensajeError('')
    setCasoNuevo(null)

    try {
      const respuesta = await api.post('/casos/generar', datos)
      dispatch(agregarCaso(respuesta.data.casoGuardado))
      setCasoNuevo(respuesta.data.casoGuardado)
      reset()
    } catch (err) {
      setMensajeError(
        err.response?.data?.message || 'No se pudo generar el caso. Intentá nuevamente.',
      )
    }
  }

  const elegirIdea = (idea) => {
    setValue('tema', idea, { shouldValidate: true, shouldDirty: true })
  }

  if (categorias.length === 0) {
    return (
      <section className="panel__tarjeta">
        <h2 className="panel__tarjeta-titulo">Generar un caso con IA</h2>
        <p className="panel__texto">
          Para generar un caso necesitás al menos una categoría.
        </p>
        <Link to="/dashboard/admin/categorias" className="btn admin__btn">
          Crear una categoría
        </Link>
      </section>
    )
  }

  // Mientras la IA escribe: pantalla de espera en lugar del formulario
  if (isSubmitting) {
    return (
      <section className="panel__tarjeta nuevo__espera" role="status" aria-live="polite">
        <p className="cargando__texto">La IA está escribiendo el caso…</p>
        <p className="panel__texto">
          Está armando la historia, los sospechosos, las evidencias y la solución. Puede
          tardar unos segundos.
        </p>
        <div className="esqueleto esqueleto--tarjeta" aria-hidden="true"></div>
      </section>
    )
  }

  if (casoNuevo) {
    return (
      <section className="panel__tarjeta panel__premium nuevo__resultado">
        <p className="panel__premium-insignia">Borrador</p>
        <h2 className="panel__tarjeta-titulo">Caso generado</h2>
        <h3 className="nuevo__titulo">{casoNuevo.titulo}</h3>
        <p className="panel__texto">
          {casoNuevo.ubicacion} · {ETIQUETAS_DIFICULTAD[casoNuevo.dificultad]}
        </p>
        <p className="panel__texto nuevo__intro">{casoNuevo.introduccion}</p>

        <dl className="ficha__datos">
          <div>
            <dt>Sospechosos</dt>
            <dd>{casoNuevo.sospechosos?.length ?? 0}</dd>
          </div>
          <div>
            <dt>Evidencias</dt>
            <dd>{casoNuevo.evidencias?.length ?? 0}</dd>
          </div>
        </dl>

        <div className="ficha__acciones">
          <Link to={`/dashboard/admin/casos/${casoNuevo._id}`} className="btn admin__btn">
            Revisar, sumar fotos y publicar →
          </Link>
          <button type="button" className="ficha__btn-texto" onClick={() => setCasoNuevo(null)}>
            Generar otro
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="panel__tarjeta">
      <h2 className="panel__tarjeta-titulo">Generar un caso con IA</h2>

      <form className="panel__form nuevo__form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="panel__campo">
          <label htmlFor="categoria">Categoría</label>
          <select id="categoria" {...register('categoria')}>
            <option value="">Elegí una categoría</option>
            {categorias.map((categoria) => (
              <option key={categoria._id} value={categoria._id}>
                {categoria.nombre}
              </option>
            ))}
          </select>
          {errors.categoria && <p className="auth__campo-error">{errors.categoria.message}</p>}
        </div>

        <fieldset className="nuevo__grupo">
          <legend>Dificultad</legend>
          <div className="nuevo__dificultades">
            {Object.entries(ETIQUETAS_DIFICULTAD).map(([valor, texto]) => (
              <label key={valor} className="nuevo__dificultad">
                <input type="radio" value={valor} {...register('dificultad')} />
                <span>{texto}</span>
              </label>
            ))}
          </div>
          {errors.dificultad && <p className="auth__campo-error">{errors.dificultad.message}</p>}
        </fieldset>

        <div className="panel__campo">
          <label htmlFor="tema">Tema (opcional)</label>
          <textarea
            id="tema"
            rows={3}
            placeholder="Contale a la IA de qué querés que se trate el caso"
            {...register('tema')}
          />
          {errors.tema && <p className="auth__campo-error">{errors.tema.message}</p>}

          <div className="nuevo__ideas">
            <span className="nuevo__ideas-titulo">Ideas</span>
            {IDEAS.map((idea) => (
              <button
                key={idea}
                type="button"
                className="panel__chip nuevo__idea"
                onClick={() => elegirIdea(idea)}
              >
                {idea}
              </button>
            ))}
          </div>
        </div>

        {mensajeError && (
          <p className="auth__error" role="alert">
            {mensajeError}
          </p>
        )}

        <button type="submit" className="btn" disabled={!isValid}>
          Generar caso
        </button>
      </form>
    </section>
  )
}

export default GenerarCasoIA
