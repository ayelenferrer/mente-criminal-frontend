import api from '../../api/api.js'
import SubirImagen from './SubirImagen.jsx'

// Imagen principal del caso: apenas se sube, se guarda en el caso
const ImagenCaso = ({ caso, onActualizado }) => {
  const guardarImagen = async (url) => {
    const respuesta = await api.patch(`/casos/${caso._id}`, { imagen: url })
    onActualizado(respuesta.data.casoEditado)
  }

  return (
    <section className="panel__tarjeta">
      <h2 className="panel__tarjeta-titulo">Imagen del caso</h2>
      <SubirImagen
        imagenActual={caso.imagen}
        carpeta="casos"
        etiqueta="Imagen"
        textoVacio="Este caso todavía no tiene imagen"
        onSubida={guardarImagen}
      />
    </section>
  )
}

export default ImagenCaso
