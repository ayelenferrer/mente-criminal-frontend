import { LIMITE_PLUS, MAX_PISTAS } from '../../utils/constantes.js'

// "mejora" marca las filas donde premium da algo más que plus
const FILAS = [
  {
    caracteristica: 'Investigaciones',
    plus: `Hasta ${LIMITE_PLUS}`,
    premium: 'Ilimitadas',
    mejora: true,
  },
  {
    caracteristica: 'Pistas por caso',
    plus: `${MAX_PISTAS}`,
    premium: `${MAX_PISTAS}`,
  },
  {
    caracteristica: 'Análisis de hipótesis con IA',
    plus: '1 por caso',
    premium: '1 por caso',
  },
  {
    caracteristica: 'Investigaciones eliminadas',
    plus: 'Cuentan para el límite',
    premium: 'No te limitan',
    mejora: true,
  },
]

// Tabla para que un usuario plus vea qué gana al pasarse a premium
const ComparacionPlanes = () => {
  return (
    <section className="panel__tarjeta">
      <h2 className="panel__tarjeta-titulo" id="titulo-comparar-planes">
        Comparar planes
      </h2>

      <div className="tabla-planes__contenedor">
        <table className="tabla-planes" aria-labelledby="titulo-comparar-planes">
          <thead>
            <tr>
              <th scope="col">Característica</th>
              <th scope="col" className="tabla-planes__actual">
                Plus <span className="tabla-planes__etiqueta">Tu plan</span>
              </th>
              <th scope="col">Premium</th>
            </tr>
          </thead>

          <tbody>
            {FILAS.map((fila) => (
              <tr key={fila.caracteristica}>
                <th scope="row">{fila.caracteristica}</th>
                <td className="tabla-planes__actual">{fila.plus}</td>
                <td className={fila.mejora ? 'tabla-planes__mejora' : undefined}>
                  {fila.premium}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default ComparacionPlanes
