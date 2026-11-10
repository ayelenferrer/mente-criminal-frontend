import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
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

// La IA propone un caso (POST /casos/generar) y el admin decide si guardarlo (POST /casos)
const GenerarCasoIA = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const categorias = useSelector((state) => state.categorias.items)
  const [mensajeError, setMensajeError] = useState('')
  const [propuesta, setPropuesta] = useState(null)
  const [guardando, setGuardando] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    resolver: joiResolver(esquemaGenerarCaso),
    mode: 'onChange',
    defaultValues: { categoria: '', dificultad: '', tema: '' },
  })

  const generar = async (datos) => {
    setMensajeError('')
    setPropuesta(null)

    try {
      const respuesta = await api.post('/casos/generar', datos)
      setPropuesta(respuesta.data.casoPropuesto)
    } catch (err) {
      setMensajeError(
        err.response?.data?.message || 'No se pudo generar el caso. Intentá nuevamente.',
      )
    }
  }

  // Recién acá el caso se guarda: queda como borrador y abrimos el editor
  const guardar = async () => {
    setMensajeError('')
    setGuardando(true)

    try {
      const respuesta = await api.post('/casos', propuesta)
      const casoGuardado = respuesta.data.casoGuardado
      dispatch(agregarCaso(casoGuardado))
      navigate(`/dashboard/admin/casos/${casoGuardado._id}`)
    } catch (err) {
      setMensajeError(err.response?.data?.message || 'No se pudo guardar el caso.')
      setGuardando(false)
    }
  }

  // Vuelve al formulario con los mismos datos, por si se quiere generar otra propuesta
  const descartar = () => {
    setPropuesta(null)
    setMensajeError('')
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

  if (propuesta) {
    const culpable = propuesta.sospechosos.find((sospechoso) => sospechoso.esCulpable)

    return (
      <section className="panel__tarjeta panel__premium nuevo__resultado">
        <p className="panel__premium-insignia">Propuesta</p>
        <h2 className="panel__tarjeta-titulo">La IA propone este caso</h2>
        <h3 className="nuevo__titulo">{propuesta.titulo}</h3>
        <p className="panel__texto">
          {propuesta.ubicacion} · {ETIQUETAS_DIFICULTAD[propuesta.dificultad]}
        </p>
        <p className="panel__texto nuevo__intro">{propuesta.introduccion}</p>

        <dl className="ficha__datos nuevo__datos">
          <div>
            <dt>Sospechosos</dt>
            <dd>{propuesta.sospechosos.length}</dd>
          </div>
          <div>
            <dt>Evidencias</dt>
            <dd>{propuesta.evidencias.length}</dd>
          </div>
          <div>
            <dt>Pistas</dt>
            <dd>{propuesta.pistas?.length ?? 0}</dd>
          </div>
        </dl>

        <p className="panel__texto">
          <strong>Sospechosos:</strong>{' '}
          {propuesta.sospechosos.map((sospechoso) => sospechoso.nombre).join(', ')}.
          {culpable && (
            <>
              {' '}
              <strong>Culpable:</strong> {culpable.nombre}.
            </>
          )}
        </p>

        <p className="admin__ayuda">
          Todavía no se guardó. Si te gusta, guardalo como borrador para revisarlo, sumar las
          fotos y publicarlo.
        </p>

        {mensajeError && (
          <p className="auth__error" role="alert">
            {mensajeError}
          </p>
        )}

        <div className="ficha__acciones">
          <button type="button" className="btn admin__btn" onClick={guardar} disabled={guardando}>
            {guardando ? 'Guardando...' : 'Guardar como borrador'}
          </button>
          <button
            type="button"
            className="ficha__btn-texto"
            onClick={descartar}
            disabled={guardando}
          >
            Descartar y generar otro
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="panel__tarjeta">
      <h2 className="panel__tarjeta-titulo">Generar un caso con IA</h2>

      <form className="panel__form nuevo__form" onSubmit={handleSubmit(generar)} noValidate>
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
          Generar propuesta
        </button>
      </form>
    </section>
  )
}

export default GenerarCasoIA
