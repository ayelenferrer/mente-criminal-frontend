import { useRef, useState } from 'react'
import api from '../../api/api.js'

const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp']
const MAX_MB = 4

const ImagenCaso = ({ caso, onActualizado }) => {
  const [archivo, setArchivo] = useState(null)
  const [vista, setVista] = useState('')
  const [error, setError] = useState('')
  const [subiendo, setSubiendo] = useState(false)
  const inputRef = useRef(null)

  const limpiar = () => {
    if (vista) URL.revokeObjectURL(vista)
    setArchivo(null)
    setVista('')
    if (inputRef.current) inputRef.current.value = ''
  }

  const elegirArchivo = (evento) => {
    const elegido = evento.target.files[0]
    setError('')
    if (vista) URL.revokeObjectURL(vista)

    if (!elegido) {
      setArchivo(null)
      setVista('')
      return
    }

    if (!TIPOS_PERMITIDOS.includes(elegido.type)) {
      setError('El archivo tiene que ser una imagen JPG, PNG o WEBP.')
      limpiar()
      return
    }

    if (elegido.size > MAX_MB * 1024 * 1024) {
      setError(`La imagen no puede pesar más de ${MAX_MB} MB.`)
      limpiar()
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
      datos.append('folder', 'casos')

      const subida = await api.post('/uploads/cloudinary', datos, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      const respuesta = await api.patch(`/casos/${caso._id}`, {
        imagen: subida.data.url,
      })

      onActualizado(respuesta.data.casoEditado)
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

  const imagenMostrada = vista || caso.imagen

  return (
    <section className="admin__imagen-bloque">
      <h2 className="panel__tarjeta-titulo">Imagen del caso</h2>

      {imagenMostrada ? (
        <div
          className="admin__imagen"
          style={{ backgroundImage: `url(${imagenMostrada})` }}
          role="img"
          aria-label={`Imagen de ${caso.titulo}`}
        />
      ) : (
        <p className="panel__texto">Este caso todavía no tiene imagen.</p>
      )}

      <div className="panel__campo">
        <label htmlFor="imagen">{caso.imagen ? 'Cambiar imagen' : 'Subir imagen'}</label>
        <input
          id="imagen"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          ref={inputRef}
          onChange={elegirArchivo}
        />
      </div>

      {error && (
        <p className="auth__error" role="alert">
          {error}
        </p>
      )}

      {archivo && (
        <button type="button" className="btn" onClick={subir} disabled={subiendo}>
          {subiendo ? 'Subiendo...' : 'Guardar imagen'}
        </button>
      )}
    </section>
  )
}

export default ImagenCaso