import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { Link } from 'react-router'
import { useForm } from 'react-hook-form'
import { joiResolver } from '@hookform/resolvers/joi'
import api from '../../api/api.js'
import { agregarCaso } from '../../features/casosSlice.js'
import { esquemaGenerarCaso } from '../../validators/casos.validators.js'

const GenerarCasoIA = () => {
  const dispatch = useDispatch()
  const [categorias, setCategorias] = useState([])
  const [errorCategorias, setErrorCategorias] = useState('')
  const [mensajeError, setMensajeError] = useState('')
  const [casoNuevo, setCasoNuevo] = useState(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    resolver: joiResolver(esquemaGenerarCaso),
    mode: 'onChange',
    defaultValues: { categoria: '', dificultad: '', tema: '' },
  })

  useEffect(() => {
    const cargarCategorias = async () => {
      try {
        const respuesta = await api.get('/categorias', { params: { limit: 50 } })
        setCategorias(respuesta.data.categorias)
      } catch (err) {
        setErrorCategorias(
          err.response?.data?.message || 'No se pudieron cargar las categorías.',
        )
      }
    }

    cargarCategorias()
  }, [])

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

  return (
    <section className="panel__tarjeta admin__generar">
      <h2 className="panel__tarjeta-titulo">Generar un caso con IA</h2>
      <p className="panel__texto">
        La IA arma el caso completo y lo guarda como borrador. Revisalo y publicalo
        cuando estés conforme.
      </p>

      <form className="panel__form" onSubmit={handleSubmit(onSubmit)} noValidate>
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
          {errors.categoria && (
            <p className="auth__campo-error">{errors.categoria.message}</p>
          )}
        </div>

        <div className="panel__campo">
          <label htmlFor="dificultad-ia">Dificultad</label>
          <select id="dificultad-ia" {...register('dificultad')}>
            <option value="">Elegí una dificultad</option>
            <option value="facil">Fácil</option>
            <option value="medio">Medio</option>
            <option value="dificil">Difícil</option>
          </select>
          {errors.dificultad && (
            <p className="auth__campo-error">{errors.dificultad.message}</p>
          )}
        </div>

        <div className="panel__campo">
          <label htmlFor="tema">Tema (opcional)</label>
          <input
            id="tema"
            type="text"
            placeholder="Ej: un robo en un museo durante una tormenta"
            {...register('tema')}
          />
          {errors.tema && <p className="auth__campo-error">{errors.tema.message}</p>}
        </div>

        {errorCategorias && (
          <p className="auth__error" role="alert">
            {errorCategorias}
          </p>
        )}
        {mensajeError && (
          <p className="auth__error" role="alert">
            {mensajeError}
          </p>
        )}
        {casoNuevo && (
          <p className="panel__exito" role="status">
            Caso generado: «{casoNuevo.titulo}».{' '}
            <Link to={`/dashboard/admin/casos/${casoNuevo._id}`}>Revisarlo</Link>
          </p>
        )}

        <button type="submit" className="btn" disabled={!isValid || isSubmitting}>
          {isSubmitting ? 'Generando...' : 'Generar caso'}
        </button>
      </form>
    </section>
  )
}

export default GenerarCasoIA