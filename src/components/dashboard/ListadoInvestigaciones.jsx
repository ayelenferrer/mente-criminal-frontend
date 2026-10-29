import { useSelector } from 'react-redux'

const ETIQUETAS_ESTADO = {
  en_curso: 'En curso',
  resuelto_correcto: 'Resuelta: correcta',
  resuelto_incorrecto: 'Resuelta: incorrecta',
}

const ListadoInvestigaciones = () => {
  const investigaciones = useSelector((state) => state.investigaciones.items)
  const casos = useSelector((state) => state.casos.items)

  if (investigaciones.length === 0) {
    return <p>Todavía no tenés investigaciones.</p>
  }

  const buscarTitulo = (idCaso) => {
    const caso = casos.find((c) => c._id === idCaso)
    return caso ? caso.titulo : 'Caso no disponible'
  }

  return (
    <ul>
      {investigaciones.map((investigacion) => (
        <li key={investigacion._id}>
          <h3>{buscarTitulo(investigacion.caso)}</h3>
          <p>Estado: {ETIQUETAS_ESTADO[investigacion.estado]}</p>
          <p>Pistas usadas: {investigacion.pistasUsadas.length} de 3</p>
          <p>Puntaje: {investigacion.puntaje}</p>
          <p>
            Iniciada el{' '}
            {new Date(investigacion.createdAt).toLocaleDateString('es-UY')}
          </p>
          {investigacion.notas && <p>Notas: {investigacion.notas}</p>}
        </li>
      ))}
    </ul>
  )
}

export default ListadoInvestigaciones