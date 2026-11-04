const METRICAS = [1, 2, 3, 4]
const BLOQUES = [1, 2, 3]

// Esqueleto con la forma de lo que va a aparecer, mientras llegan los datos.
// forma: 'resumen' (métricas + tarjetas), 'tarjetas' o 'fichas'
const Cargando = ({ texto, forma = 'tarjetas' }) => {
  return (
    <div className="cargando" role="status" aria-live="polite">
      <p className="cargando__texto">{texto}</p>

      {forma === 'resumen' && (
        <div className="panel__metricas" aria-hidden="true">
          {METRICAS.map((numero) => (
            <div key={numero} className="esqueleto esqueleto--metrica"></div>
          ))}
        </div>
      )}

      {forma === 'fichas' ? (
        <div className="panel__fichas" aria-hidden="true">
          {BLOQUES.map((numero) => (
            <div key={numero} className="esqueleto esqueleto--ficha"></div>
          ))}
        </div>
      ) : (
        <div className="panel__grilla" aria-hidden="true">
          {BLOQUES.map((numero) => (
            <div key={numero} className="esqueleto esqueleto--tarjeta"></div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Cargando
