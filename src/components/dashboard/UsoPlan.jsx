import { useSelector } from 'react-redux'
import { ArcElement, Chart as ChartJS, Legend, Tooltip } from 'chart.js'
import { Doughnut } from 'react-chartjs-2'
import { LIMITE_PLUS } from '../../utils/constantes.js'

// Chart.js solo carga las piezas que registramos: un gráfico de arcos, leyenda y tooltip
ChartJS.register(ArcElement, Tooltip, Legend)

const opciones = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '74%',
  plugins: {
    legend: {
      display: false,
    },
  },
}

const UsoPlan = () => {
  const plan = useSelector((state) => state.auth.usuario?.plan)
  const usadas = useSelector((state) => state.investigaciones.usadas)

  if (plan === 'premium') {
    return (
      <section className="panel__tarjeta">
        <h2 className="panel__tarjeta-titulo">Uso del plan</h2>
        <p className="panel__cifra">{usadas}</p>
        <p className="panel__texto">
          investigaciones iniciadas. Con el plan premium no tenés límite.
        </p>
      </section>
    )
  }

  const disponibles = Math.max(LIMITE_PLUS - usadas, 0)
  const porcentaje = Math.min(Math.round((usadas / LIMITE_PLUS) * 100), 100)

  const datos = {
    labels: ['Usadas', 'Disponibles'],
    datasets: [
      {
        label: 'Investigaciones',
        data: [usadas, disponibles],
        backgroundColor: ['#f2b84b', 'rgba(233, 240, 244, 0.1)'],
        borderWidth: 0,
      },
    ],
  }

  return (
    <section className="panel__tarjeta">
      <h2 className="panel__tarjeta-titulo">Uso del plan</h2>

      <div
        className="panel__dona"
        role="img"
        aria-label={`Usaste ${usadas} de ${LIMITE_PLUS} investigaciones`}
      >
        <Doughnut data={datos} options={opciones} />
        <p className="panel__dona-centro">
          <strong>{porcentaje}%</strong>
          <span>usado</span>
        </p>
      </div>

      <p className="panel__texto">
        Usaste <strong>{usadas} de {LIMITE_PLUS}</strong> investigaciones del plan
        plus. Las eliminadas también cuentan para el límite.
      </p>

      {usadas >= LIMITE_PLUS && (
        <p className="panel__alerta" role="alert">
          Alcanzaste el límite de tu plan. Pasate a premium para seguir investigando.
        </p>
      )}
    </section>
  )
}

export default UsoPlan
