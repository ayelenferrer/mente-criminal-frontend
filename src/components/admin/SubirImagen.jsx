import { useId, useRef, useState } from 'react'
import api from '../../api/api.js'

// Mismos límites que valida la API
const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp']
const MAX_MB = 4

// Elige, valida y sube una imagen a Cloudinary. Quien lo usa decide qué hacer con la URL:
// - onSubida(url): se llama con la URL ya subida (puede ser async)
// - onQuitar: opcional, muestra el botón para sacar la imagen actual
// - forma: 'ancha' (imagen del caso) o 'retrato' (foto de un sospechoso)
const SubirImagen = ({
  imagenActual,
  carpeta,
  etiqueta,
  textoVacio,
  forma = 'ancha',
  onSubida,
  onQuitar,
}) => {
  const [archivo, setArchivo] = useState(null)
  const [vista, setVista] = useState('')
  const [error, setError] = useState('')
  const [subiendo, setSubiendo] = useState(false)
  const inputRef = useRef(null)
  const idInput = useId()

  const limpiar = () => {
    if (vista) URL.revokeObjectURL(vista)
    setArchivo(null)
    setVista('')
    if (inputRef.current) inputRef.current.value = ''
  }

  const elegirArchivo = (evento) => {
    const elegido = evento.target.files[0]
    setError('')
    limpiar()

    if (!elegido) return

    if (!TIPOS_PERMITIDOS.includes(elegido.type)) {
      setError('El archivo tiene que ser una imagen JPG, PNG o WEBP.')
      return
    }

    if (elegido.size > MAX_MB * 1024 * 1024) {
      setError(`La imagen no puede pesar más de ${MAX_MB} MB.`)
      return
    }

    setArchivo(elegido)
    setVista(URL.createObjectURL(elegido))
  }

  const subir = async () => {
    setSubiendo(true)
    setError('')

    try {
      const datos = new FormData()
      datos.append('imagen', archivo)
      datos.append('folder', carpeta)

      const respuesta = await api.post('/uploads/cloudinary', datos, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      await onSubida(respuesta.data.url)
      limpiar()
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'No se pudo subir la imagen.',
      )
    } finally {
      setSubiendo(false)
    }
  }

  const imagenMostrada = vista || imagenActual

  return (
    <div className={`subir-imagen subir-imagen--${forma}`}>
      <div
        className={`subir-imagen__vista${imagenMostrada ? '' : ' subir-imagen__vista--vacia'}`}
        style={imagenMostrada ? { backgroundImage: `url(${imagenMostrada})` } : undefined}
        role="img"
        aria-label={imagenMostrada ? etiqueta : textoVacio}
      >
        {!imagenMostrada && <span>{textoVacio}</span>}
        {vista && <span className="subir-imagen__aviso">Vista previa</span>}
      </div>

      <div className="subir-imagen__controles">
        <div className="panel__campo">
          <label htmlFor={idInput}>
            {imagenActual ? `Cambiar ${etiqueta.toLowerCase()}` : `Subir ${etiqueta.toLowerCase()}`}
          </label>
          <input
            id={idInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            ref={inputRef}
            onChange={elegirArchivo}
            disabled={subiendo}
          />
        </div>

        {error && (
          <p className="auth__error" role="alert">
            {error}
          </p>
        )}

        <div className="ficha__acciones">
          {archivo && (
            <>
              <button type="button" className="btn admin__btn" onClick={subir} disabled={subiendo}>
                {subiendo ? 'Subiendo...' : 'Usar esta imagen'}
              </button>
              <button type="button" className="ficha__btn-texto" onClick={limpiar} disabled={subiendo}>
                Descartar
              </button>
            </>
          )}
          {!archivo && imagenActual && onQuitar && (
            <button type="button" className="ficha__btn-texto ficha__btn-texto--peligro" onClick={onQuitar}>
              Quitar {etiqueta.toLowerCase()}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default SubirImagen
