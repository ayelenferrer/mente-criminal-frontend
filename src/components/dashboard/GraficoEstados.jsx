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
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom',
      onHover: handleHover,
      onLeave: handleLeave,
      labels: {
        color: '#b4c3cd',
        font: { family: 'Barlow', size: 13 },
        usePointStyle: true,
        padding: 16,
      },
    },
  },
}

const GraficoEstados = () => {
  const investigaciones = useSelector((state) => state.investigaciones.items)

  if (investigaciones.length === 0) {
    return (
      <section className="panel__tarjeta">
        <h2 className="panel__tarjeta-titulo">Investigaciones por estado</h2>
        <p className="panel__texto">
          Cuando empieces a investigar, vas a ver acá cómo te va en cada caso.
        </p>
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
    labels: ['En curso', 'Correctas', 'Incorrectas'],
    datasets: [
      {
        label: 'Investigaciones',
        data: [enCurso, correctas, incorrectas],
        backgroundColor: ['#f2b84b', '#7ad9a5', '#c0574a'],
        borderColor: '#0e1922',
        borderWidth: 2,
      },
    ],
  }

  return (
    <section className="panel__tarjeta">
      <h2 className="panel__tarjeta-titulo">Investigaciones por estado</h2>

      <div className="panel__torta">
        <Pie data={datos} options={opciones} />
      </div>
    </section>
  )
}

export default GraficoEstados
