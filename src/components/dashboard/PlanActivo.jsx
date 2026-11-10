import { MAX_PISTAS } from '../../utils/constantes.js'

const BENEFICIOS = [
  'Investigaciones ilimitadas',
  'Las investigaciones eliminadas no te limitan',
  `${MAX_PISTAS} pistas y un análisis con IA en cada caso`,
]

// Reemplaza a la tabla comparativa cuando el usuario ya es premium
const PlanActivo = () => {
  return (
    <section className="panel__tarjeta panel__premium">
      <p className="panel__premium-insignia">Activo</p>
      <h2 className="panel__tarjeta-titulo">Tu plan premium</h2>
      <p className="panel__texto">
        Ya tenés todo desbloqueado. Abrí todos los casos que quieras y seguí
        investigando sin límites.
      </p>

      <ul className="panel__beneficios">
        {BENEFICIOS.map((beneficio) => (
          <li key={beneficio}>{beneficio}</li>
        ))}
      </ul>
    </section>
  )
}

export default PlanActivo
