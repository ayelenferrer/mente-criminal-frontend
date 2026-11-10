import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { joiResolver } from '@hookform/resolvers/joi'
import api from '../api/api.js'
import { agregarCategoria } from '../features/categoriasSlice.js'
import { esquemaCategoria } from '../validators/categorias.validators.js'
import FilaCategoria from '../components/admin/FilaCategoria.jsx'

const CategoriasPage = () => {
  const dispatch = useDispatch()
  const categorias = useSelector((state) => state.categorias.items)
  const casos = useSelector((state) => state.casos.items)
  const [mensajeError, setMensajeError] = useState('')
  const [mensajeExito, setMensajeExito] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    resolver: joiResolver(esquemaCategoria),
    mode: 'onChange',
    defaultValues: { nombre: '', descripcion: '' },
  })

  // El aviso de éxito se va solo a los 4 segundos (lo que dura su animación en el CSS)
  useEffect(() => {
    if (!mensajeExito) return

    const temporizador = setTimeout(() => setMensajeExito(''), 4000)
    return () => clearTimeout(temporizador)
  }, [mensajeExito])

  // Cuántos casos usa cada categoría: la API no deja eliminar las que tienen casos
  const contarCasos = (id) => casos.filter((caso) => caso.categoria === id).length

  const crear = async (datos) => {
    setMensajeError('')
    setMensajeExito('')

    try {
      const respuesta = await api.post('/categorias', datos)
      dispatch(agregarCategoria(respuesta.data.categoriaGuardada))
      reset()
      setMensajeExito(`Categoría «${respuesta.data.categoriaGuardada.nombre}» creada.`)
    } catch (error) {
      setMensajeError(error.response?.data?.message || 'No se pudo crear la categoría.')
    }
  }

  return (
    <>
      <header className="panel__encabezado">
        <p className="inicio__eyebrow">Administración</p>
        <h1 className="panel__titulo">Categorías</h1>
        <p className="panel__bajada">
          Agrupan los casos por tipo de crimen. La IA usa la categoría para escribir cada caso.
        </p>
      </header>

      <div className="categorias">
        {categorias.length === 0 ? (
          <p className="panel__vacio">Todavía no hay categorías. Creá la primera.</p>
        ) : (
          <ul className="admin__lista">
            {categorias.map((categoria) => (
              <FilaCategoria
                key={categoria._id}
                categoria={categoria}
                cantidadCasos={contarCasos(categoria._id)}
              />
            ))}
          </ul>
        )}

        <section className="panel__tarjeta categorias__nueva">
          <h2 className="panel__tarjeta-titulo">Nueva categoría</h2>

          <form className="panel__form" onSubmit={handleSubmit(crear)} noValidate>
            <div className="panel__campo">
              <label htmlFor="nueva-categoria-nombre">Nombre</label>
              <input
                id="nueva-categoria-nombre"
                type="text"
                placeholder="Ej: Estafa"
                {...register('nombre')}
              />
              {errors.nombre && <p className="auth__campo-error">{errors.nombre.message}</p>}
            </div>

            <div className="panel__campo">
              <label htmlFor="nueva-categoria-descripcion">Descripción</label>
              <textarea
                id="nueva-categoria-descripcion"
                rows={3}
                placeholder="Ej: Engaños para quedarse con dinero o bienes ajenos"
                {...register('descripcion')}
              />
              {errors.descripcion && (
                <p className="auth__campo-error">{errors.descripcion.message}</p>
              )}
            </div>

            {mensajeError && (
              <p className="auth__error" role="alert">
                {mensajeError}
              </p>
            )}
            {mensajeExito && (
              <p className="panel__exito panel__aviso-temporal" role="status">
                {mensajeExito}
              </p>
            )}

            <button type="submit" className="btn" disabled={!isValid || isSubmitting}>
              {isSubmitting ? 'Creando...' : 'Crear categoría'}
            </button>
          </form>
        </section>
      </div>
    </>
  )
}

export default CategoriasPage
