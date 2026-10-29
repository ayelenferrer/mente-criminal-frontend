import { useSelector } from 'react-redux'
import { ArcElement, Chart as ChartJS, Legend, Tooltip } from 'chart.js'
import { Pie } from 'react-chartjs-2'

ChartJS.register(ArcElement, Tooltip, Legend)

// Al pasar el mouse por la leyenda, los demás sectores se atenúan
// ('4D' agrega transparencia al color)
const handleHover = (evento, item, legend) => {
  legend.chart.data.datasets[0].backgroundColor.forEach(
    (color, indice, colores) => {
      colores[indice] =
        indice === item.index || color.length === 9 ? color : color + '4D'
    },
  )
  legend.chart.update()
}

// Al sacar el mouse, se quita la transparencia
const handleLeave = (evento, item, legend) => {
  legend.chart.data.datasets[0].backgroundColor.forEach(
    (color, indice, colores) => {
      colores[indice] = color.length === 9 ? color.slice(0, -2) : color
    },
  )
  legend.chart.update()
}

const opciones = {
  responsive: true,
  plugins: {
    legend: {
      position: 'top',
      onHover: handleHover,
      onLeave: handleLeave,
    },
  },
}

const GraficoEstados = () => {
  const investigaciones = useSelector((state) => state.investigaciones.items)

  if (investigaciones.length === 0) {
    return (
      <section>
        <h2>Mis investigaciones por estado</h2>
        <p>Cuando empieces a investigar, vas a ver acá el gráfico.</p>
      </section>
    )
  }

  const enCurso = investigaciones.filter((i) => i.estado === 'en_curso').length
  const correctas = investigaciones.filter(
    (i) => i.estado === 'resuelto_correcto',
  ).length
  const incorrectas = investigaciones.filter(
    (i) => i.estado === 'resuelto_incorrecto',
  ).length

  const datos = {
    labels: ['En curso', 'Resueltas: correctas', 'Resueltas: incorrectas'],
    datasets: [
      {
        label: 'Investigaciones',
        data: [enCurso, correctas, incorrectas],
        backgroundColor: ['#F1C40F', '#27AE60', '#CB4335'],
        borderWidth: 1,
      },
    ],
  }

  return (
    <section>
      <h2>Mis investigaciones por estado</h2>

      <div style={{ maxWidth: '240px' }}>
        <Pie data={datos} options={opciones} />
      </div>
    </section>
  )
}

export default GraficoEstados