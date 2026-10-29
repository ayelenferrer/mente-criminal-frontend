import { useSelector } from 'react-redux'
import { ArcElement, Chart as ChartJS, Legend, Tooltip } from 'chart.js'
import { Doughnut } from 'react-chartjs-2'

// Chart.js solo carga las piezas que registramos: un gráfico de arcos, leyenda y tooltip
ChartJS.register(ArcElement, Tooltip, Legend)

// Mismo límite que aplica la API para el plan plus
const LIMITE_PLUS = 4

const opciones = {
  responsive: true,
  plugins: {
    legend: {
      position: 'top',
    },
  },
}

const UsoPlan = () => {
  const plan = useSelector((state) => state.auth.usuario?.plan)
  const usadas = useSelector((state) => state.investigaciones.usadas)

  if (plan === 'premium') {
    return (
      <section>
        <h2>Uso del plan</h2>
        <p>Plan premium: investigaciones ilimitadas.</p>
        <p>Investigaciones iniciadas: {usadas}</p>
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
        backgroundColor: ['#CB4335', '#27AE60'],
        borderWidth: 1,
      },
    ],
  }

  return (
    <section>
      <h2>Uso del plan</h2>
      <p>
        Plan plus: usaste {usadas} de {LIMITE_PLUS} investigaciones ({porcentaje}%).
      </p>

      <div style={{ maxWidth: '240px' }}>
        <Doughnut data={datos} options={opciones} />
      </div>

      {usadas >= LIMITE_PLUS && (
        <p role="alert">
          Alcanzaste el límite de tu plan. Pasate a premium para seguir investigando.
        </p>
      )}

      <p>Las investigaciones eliminadas también cuentan para el límite.</p>
    </section>
  )
}

export default UsoPlan