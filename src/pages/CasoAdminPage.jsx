import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useDispatch } from 'react-redux'
import { useFieldArray, useForm } from 'react-hook-form'
import { joiResolver } from '@hookform/resolvers/joi'
import api from '../api/api.js'
import { reemplazarCaso } from '../features/casosSlice.js'
import { esquemaEditarCaso } from '../validators/casos.validators.js'
import { ETIQUETAS_DIFICULTAD, MAX_PISTAS } from '../utils/constantes.js'
import ImagenCaso from '../components/admin/ImagenCaso.jsx'

// La API guarda las pistas como textos; el formulario las maneja como { texto }.
// En las listas copiamos solo los campos editables: el _id no lo acepta la API.
const camposEditables = (caso) => ({
  titulo: caso.titulo,
  ubicacion: caso.ubicacion,
  dificultad: caso.dificultad,
  introduccion: caso.introduccion,
  pistas: (caso.pistas || []).map((texto) => ({ texto })),
  solucion: {
    motivo: caso.solucion?.motivo || '',
    explicacionFinal: caso.solucion?.explicacionFinal || '',
  },
  evidencias: (caso.evidencias || []).map(({ tipo, descripcion, contenido }) => ({
    tipo,
    descripcion,
    contenido,
  })),
  sospechosos: (caso.sospechosos || []).map(({ nombre, descripcion, esCulpable }) => ({
    nombre,
    descripcion,
    esCulpable,
  })),
})

const CasoAdminPage = () => {
  const { id } = useParams()
  const dispatch = useDispatch()
  const [caso, setCaso] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensajeExito, setMensajeExito] = useState('')
  const [publicando, setPublicando] = useState(false)

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isValid, isDirty, isSubmitting },
  } = useForm({
    resolver: joiResolver(esquemaEditarCaso),
    mode: 'onChange',
  })

  const {
    fields: pistas,
    append: agregarPista,
    remove: quitarPista,
  } = useFieldArray({ control, name: 'pistas' })

  const {
    fields: evidencias,
    append: agregarEvidencia,
    remove: quitarEvidencia,
  } = useFieldArray({ control, name: 'evidencias' })

  const {
    fields: sospechosos,
    append: agregarSospechoso,
    remove: quitarSospechoso,
  } = useFieldArray({ control, name: 'sospechosos' })

  // Al marcar un culpable, desmarca a los demás
  const marcarCulpable = (indiceElegido) => {
    sospechosos.forEach((_, indice) => {
      if (indice !== indiceElegido) {
        setValue(`sospechosos.${indice}.esCulpable`, false, {
          shouldDirty: true,
          shouldValidate: true,
        })
      }
    })
  }

  useEffect(() => {
    const cargarCaso = async () => {
      try {
        const respuesta = await api.get(`/casos/${id}`)
        setCaso(respuesta.data.caso)
        reset(camposEditables(respuesta.data.caso))
      } catch (err) {
        setError(err.response?.data?.message || 'No se pudo cargar el caso.')
      } finally {
        setCargando(false)
      }
    }

    cargarCaso()
  }, [id, reset])

  const onSubmit = async (datos) => {
    setError('')
    setMensajeExito('')
    try {
      const cuerpo = { ...datos, pistas: datos.pistas.map((pista) => pista.texto) }
      const respuesta = await api.patch(`/casos/${id}`, cuerpo)
      setCaso(respuesta.data.casoEditado)
      dispatch(reemplazarCaso(respuesta.data.casoEditado))
      reset(camposEditables(respuesta.data.casoEditado))
      setMensajeExito('Cambios guardados.')
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudieron guardar los cambios.')
    }
  }

  const publicar = async () => {
    setPublicando(true)
    setError('')
    setMensajeExito('')
    try {
      const respuesta = await api.patch(`/casos/${id}/publicar`)
      setCaso(respuesta.data.casoPublicado)
      dispatch(reemplazarCaso(respuesta.data.casoPublicado))
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo publicar el caso.')
    } finally {
      setPublicando(false)
    }
  }

  if (cargando) return <p className="panel__estado">Abriendo el caso...</p>

  if (!caso) {
    return (
      <>
        <p className="auth__error" role="alert">
          {error || 'Caso no encontrado.'}
        </p>
        <Link to="/dashboard/admin" className="btn">
          Volver a los casos
        </Link>
      </>
    )
  }

  return (
    <>
      <header className="panel__encabezado">
        <p className="inicio__eyebrow">
          <Link to="/dashboard/admin">← Volver a los casos</Link>
        </p>
        <h1 className="panel__titulo">{caso.titulo}</h1>
        <p className="panel__bajada">
          {caso.ubicacion} · {ETIQUETAS_DIFICULTAD[caso.dificultad]}
        </p>
      </header>

      {error && (
        <p className="auth__error" role="alert">
          {error}
        </p>
      )}

      <div className="admin__fila admin__fila--caso">
        <span className={`admin__estado admin__estado--${caso.estado}`}>
          {caso.estado === 'publicado' ? 'Publicado' : 'Borrador'}
        </span>

        {caso.estado === 'borrador' && (
          <button type="button" className="btn" onClick={publicar} disabled={publicando}>
            {publicando ? 'Publicando...' : 'Publicar caso'}
          </button>
        )}
      </div>

      <ImagenCaso
        caso={caso}
        onActualizado={(casoEditado) => {
          setCaso(casoEditado)
          dispatch(reemplazarCaso(casoEditado))
        }}
      />

      <form className="panel__form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="panel__campo">
          <label htmlFor="titulo">Título</label>
          <input id="titulo" type="text" {...register('titulo')} />
          {errors.titulo && <p className="auth__campo-error">{errors.titulo.message}</p>}
        </div>

        <div className="panel__campo">
          <label htmlFor="ubicacion">Ubicación</label>
          <input id="ubicacion" type="text" {...register('ubicacion')} />
          {errors.ubicacion && (
            <p className="auth__campo-error">{errors.ubicacion.message}</p>
          )}
        </div>

        <div className="panel__campo">
          <label htmlFor="dificultad">Dificultad</label>
          <select id="dificultad" {...register('dificultad')}>
            <option value="facil">Fácil</option>
            <option value="medio">Medio</option>
            <option value="dificil">Difícil</option>
          </select>
          {errors.dificultad && (
            <p className="auth__campo-error">{errors.dificultad.message}</p>
          )}
        </div>

        <div className="panel__campo">
          <label htmlFor="introduccion">Introducción</label>
          <textarea id="introduccion" rows={6} {...register('introduccion')} />
          {errors.introduccion && (
            <p className="auth__campo-error">{errors.introduccion.message}</p>
          )}
        </div>

        <fieldset className="admin__grupo">
          <legend>
            Pistas ({pistas.length}/{MAX_PISTAS})
          </legend>

          {pistas.length === 0 && (
            <p className="panel__texto">Este caso no tiene pistas.</p>
          )}

          {pistas.map((pista, indice) => (
            <div key={pista.id} className="panel__campo">
              <label htmlFor={`pista-${indice}`}>Pista {indice + 1}</label>
              <div className="admin__pista">
                <input
                  id={`pista-${indice}`}
                  type="text"
                  {...register(`pistas.${indice}.texto`)}
                />
                <button
                  type="button"
                  className="panel__salir"
                  onClick={() => quitarPista(indice)}
                >
                  Quitar
                </button>
              </div>
              {errors.pistas?.[indice]?.texto && (
                <p className="auth__campo-error">{errors.pistas[indice].texto.message}</p>
              )}
            </div>
          ))}

          {pistas.length < MAX_PISTAS && (
            <button
              type="button"
              className="panel__salir"
              onClick={() => agregarPista({ texto: '' })}
            >
              Agregar pista
            </button>
          )}
        </fieldset>

        <fieldset className="admin__grupo">
          <legend>Solución</legend>

          <div className="panel__campo">
            <label htmlFor="motivo">Motivo del culpable</label>
            <textarea id="motivo" rows={3} {...register('solucion.motivo')} />
            {errors.solucion?.motivo && (
              <p className="auth__campo-error">{errors.solucion.motivo.message}</p>
            )}
          </div>

          <div className="panel__campo">
            <label htmlFor="explicacionFinal">Explicación final</label>
            <textarea
              id="explicacionFinal"
              rows={6}
              {...register('solucion.explicacionFinal')}
            />
            {errors.solucion?.explicacionFinal && (
              <p className="auth__campo-error">{errors.solucion.explicacionFinal.message}</p>
            )}
          </div>
        </fieldset>

        <fieldset className="admin__grupo">
          <legend>Evidencias ({evidencias.length})</legend>

          {evidencias.map((evidencia, indice) => (
            <div key={evidencia.id} className="admin__item">
              <div className="admin__item-cabecera">
                <h3 className="admin__item-titulo">Evidencia {indice + 1}</h3>
                {evidencias.length > 1 && (
                  <button
                    type="button"
                    className="panel__salir"
                    onClick={() => quitarEvidencia(indice)}
                  >
                    Quitar
                  </button>
                )}
              </div>

              <div className="panel__campo">
                <label htmlFor={`evidencia-tipo-${indice}`}>Tipo</label>
                <input
                  id={`evidencia-tipo-${indice}`}
                  type="text"
                  {...register(`evidencias.${indice}.tipo`)}
                />
                {errors.evidencias?.[indice]?.tipo && (
                  <p className="auth__campo-error">
                    {errors.evidencias[indice].tipo.message}
                  </p>
                )}
              </div>

              <div className="panel__campo">
                <label htmlFor={`evidencia-descripcion-${indice}`}>Descripción</label>
                <textarea
                  id={`evidencia-descripcion-${indice}`}
                  rows={2}
                  {...register(`evidencias.${indice}.descripcion`)}
                />
                {errors.evidencias?.[indice]?.descripcion && (
                  <p className="auth__campo-error">
                    {errors.evidencias[indice].descripcion.message}
                  </p>
                )}
              </div>

              <div className="panel__campo">
                <label htmlFor={`evidencia-contenido-${indice}`}>Contenido</label>
                <textarea
                  id={`evidencia-contenido-${indice}`}
                  rows={3}
                  {...register(`evidencias.${indice}.contenido`)}
                />
                {errors.evidencias?.[indice]?.contenido && (
                  <p className="auth__campo-error">
                    {errors.evidencias[indice].contenido.message}
                  </p>
                )}
              </div>
            </div>
          ))}

          <button
            type="button"
            className="panel__salir"
            onClick={() => agregarEvidencia({ tipo: '', descripcion: '', contenido: '' })}
          >
            Agregar evidencia
          </button>
        </fieldset>

        <fieldset className="admin__grupo">
          <legend>Sospechosos ({sospechosos.length})</legend>

          {sospechosos.map((sospechoso, indice) => (
            <div key={sospechoso.id} className="admin__item">
              <div className="admin__item-cabecera">
                <h3 className="admin__item-titulo">Sospechoso {indice + 1}</h3>
                {sospechosos.length > 2 && (
                  <button
                    type="button"
                    className="panel__salir"
                    onClick={() => quitarSospechoso(indice)}
                  >
                    Quitar
                  </button>
                )}
              </div>

              <div className="panel__campo">
                <label htmlFor={`sospechoso-nombre-${indice}`}>Nombre</label>
                <input
                  id={`sospechoso-nombre-${indice}`}
                  type="text"
                  {...register(`sospechosos.${indice}.nombre`)}
                />
                {errors.sospechosos?.[indice]?.nombre && (
                  <p className="auth__campo-error">
                    {errors.sospechosos[indice].nombre.message}
                  </p>
                )}
              </div>

              <div className="panel__campo">
                <label htmlFor={`sospechoso-descripcion-${indice}`}>Descripción</label>
                <textarea
                  id={`sospechoso-descripcion-${indice}`}
                  rows={3}
                  {...register(`sospechosos.${indice}.descripcion`)}
                />
                {errors.sospechosos?.[indice]?.descripcion && (
                  <p className="auth__campo-error">
                    {errors.sospechosos[indice].descripcion.message}
                  </p>
                )}
              </div>

              <label className="admin__culpable">
                <input
                  type="checkbox"
                  {...register(`sospechosos.${indice}.esCulpable`, {
                    onChange: (evento) => {
                      if (evento.target.checked) marcarCulpable(indice)
                    },
                  })}
                />
                Es el culpable
              </label>
            </div>
          ))}

          {(errors.sospechosos?.message || errors.sospechosos?.root?.message) && (
            <p className="auth__campo-error">
              {errors.sospechosos.message || errors.sospechosos.root.message}
            </p>
          )}

          <button
            type="button"
            className="panel__salir"
            onClick={() =>
              agregarSospechoso({ nombre: '', descripcion: '', esCulpable: false })
            }
          >
            Agregar sospechoso
          </button>
        </fieldset>

        {mensajeExito && (
          <p className="panel__exito" role="status">
            {mensajeExito}
          </p>
        )}

        <button
          type="submit"
          className="btn"
          disabled={!isValid || !isDirty || isSubmitting}
        >
          {isSubmitting ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </form>
    </>
  )
}

export default CasoAdminPage