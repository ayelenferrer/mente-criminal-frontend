import { ETIQUETAS_ESTADO } from '../../utils/constantes.js'

const OPCIONES = [
  { valor: '', texto: 'Todas' },
  ...Object.entries(ETIQUETAS_ESTADO).map(([valor, texto]) => ({ valor, texto })),
]

const FiltroEstados = ({ estado, onCambiar }) => {
  return (
    <div className="panel__filtro" role="group" aria-label="Filtrar por estado">
      {OPCIONES.map((opcion) => (
        <button
          key={opcion.valor || 'todas'}
          type="button"
          className="panel__chip"
          aria-pressed={estado === opcion.valor}
          onClick={() => onCambiar(opcion.valor)}
        >
          {opcion.texto}
        </button>
      ))}
    </div>
  )
}

export default FiltroEstados
