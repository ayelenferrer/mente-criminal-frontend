import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useForm } from 'react-hook-form'
import { joiResolver } from '@hookform/resolvers/joi'
import api from '../../api/api.js'
import { quitarCategoria, reemplazarCategoria } from '../../features/categoriasSlice.js'
import { esquemaCategoria } from '../../validators/categorias.validators.js'

// Una fila de categoría: edición en línea y eliminación con confirmación
const FilaCategoria = ({ categoria, cantidadCasos }) => {
  // 'ver', 'editar' o 'eliminar'
  const [modo, setModo] = useState('ver')
  const [eliminando, setEliminando] = useState(false)
  const [mensajeError, setMensajeError] = useState('')
  const dispatch = useDispatch()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid, isDirty, isSubmitting },
  } = useForm({
    resolver: joiResolver(esquemaCategoria),
    mode: 'onChange',
    defaultValues: { nombre: categoria.nombre, descripcion: categoria.descripcion },
  })

  const tieneCasos = cantidadCasos > 0

  const cancelar = () => {
    reset({ nombre: categoria.nombre, descripcion: categoria.descripcion })
    setMensajeError('')
    setModo('ver')
  }

  const guardar = async (datos) => {
    setMensajeError('')

    try {
      const respuesta = await api.patch(`/categorias/${categoria._id}`, datos)
      const editada = respuesta.data.categoriaEditada
      dispatch(reemplazarCategoria(editada))
      reset({ nombre: editada.nombre, descripcion: editada.descripcion })
      setModo('ver')
    } catch (error) {
      setMensajeError(error.response?.data?.message || 'No se pudo guardar la categoría.')
    }
  }

  const eliminar = async () => {
    setMensajeError('')
    setEliminando(true)

    try {
      await api.delete(`/categorias/${categoria._id}`)
      dispatch(quitarCategoria(categoria._id))
    } catch (error) {
      // La API responde 409 si todavía hay casos en esta categoría
      setMensajeError(error.response?.data?.message || 'No se pudo eliminar la categoría.')
      setEliminando(false)
    }
  }

  if (modo === 'editar') {
    return (
      <li className="admin__fila">
        <form
          className="panel__form admin__confirmar"
          onSubmit={handleSubmit(guardar)}
          noValidate
        >
          <div className="panel__campo">
            <label htmlFor={`categoria-nombre-${categoria._id}`}>Nombre</label>
            <input id={`categoria-nombre-${categoria._id}`} type="text" {...register('nombre')} />
            {errors.nombre && <p className="auth__campo-error">{errors.nombre.message}</p>}
          </div>

          <div className="panel__campo">
            <label htmlFor={`categoria-descripcion-${categoria._id}`}>Descripción</label>
            <textarea
              id={`categoria-descripcion-${categoria._id}`}
              rows={2}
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

          <div className="ficha__acciones">
            <button
              type="submit"
              className="btn admin__btn"
              disabled={!isValid || !isDirty || isSubmitting}
            >
              {isSubmitting ? 'Guardando...' : 'Guardar'}
            </button>
            <button type="button" className="ficha__btn-texto" onClick={cancelar}>
              Cancelar
            </button>
          </div>
        </form>
      </li>
    )
  }

  return (
    <li className="admin__fila">
      <div>
        <h2 className="admin__titulo">{categoria.nombre}</h2>
        <p className="admin__detalle">{categoria.descripcion}</p>
      </div>

      <span className="categorias__contador">
        {cantidadCasos} {cantidadCasos === 1 ? 'caso' : 'casos'}
      </span>

      {modo === 'ver' && (
        <div className="admin__acciones">
          <button type="button" className="admin__accion" onClick={() => setModo('editar')}>
            Editar
          </button>
          <button
            type="button"
            className="admin__accion admin__accion--peligro"
            onClick={() => setModo('eliminar')}
          >
            Eliminar
          </button>
        </div>
      )}

      {modo === 'eliminar' && (
        <div className="ficha__confirmar admin__confirmar" role="alertdialog" aria-label="Confirmar eliminación">
          <p>
            {tieneCasos
              ? `No se puede eliminar «${categoria.nombre}»: tiene ${cantidadCasos} ${cantidadCasos === 1 ? 'caso' : 'casos'}. Pasalos a otra categoría primero.`
              : `¿Eliminar la categoría «${categoria.nombre}»?`}
          </p>
          <div className="ficha__acciones">
            {!tieneCasos && (
              <button
                type="button"
                className="ficha__btn-peligro"
                onClick={eliminar}
                disabled={eliminando}
              >
                {eliminando ? 'Eliminando...' : 'Sí, eliminar'}
              </button>
            )}
            <button
              type="button"
              className="ficha__btn-texto"
              onClick={() => setModo('ver')}
              disabled={eliminando}
            >
              {tieneCasos ? 'Entendido' : 'Cancelar'}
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

export default FilaCategoria
