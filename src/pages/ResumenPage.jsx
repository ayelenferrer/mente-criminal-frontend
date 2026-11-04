import { Navigate } from 'react-router'
import { useSelector } from 'react-redux'
import TarjetaMetrica from '../components/dashboard/TarjetaMetrica.jsx'
import UsoPlan from '../components/dashboard/UsoPlan.jsx'
import GraficoEstados from '../components/dashboard/GraficoEstados.jsx'
import AltaInvestigacion from '../components/dashboard/AltaInvestigacion.jsx'

const ResumenPage = () => {
  const usuario = useSelector((state) => state.auth.usuario)
  const investigaciones = useSelector((state) => state.investigaciones.items)

  // El admin no juega: su inicio es el panel de casos
  if (usuario?.rol === 'admin') {
    return <Navigate to="/dashboard/admin/casos" replace />
  }

  const enCurso = investigaciones.filter((i) => i.estado === 'en_curso').length
  const resueltas = investigaciones.length - enCurso
  const correctas = investigaciones.filter(
    (i) => i.estado === 'resuelto_correcto',
  ).length
  const acierto = resueltas > 0 ? Math.round((correctas / resueltas) * 100) : 0
  const puntaje = investigaciones.reduce((total, i) => total + i.puntaje, 0)

  return (
    <>
      <header className="panel__encabezado">
        <p className="inicio__eyebrow">Panel del investigador</p>
        <h1 className="panel__titulo">Hola, {usuario?.nombre}</h1>
        <p className="panel__bajada">
          {enCurso > 0
            ? `Tenés ${enCurso} ${enCurso === 1 ? 'caso abierto esperando' : 'casos abiertos esperando'} tu veredicto.`
            : 'No tenés casos abiertos. Elegí uno nuevo para empezar a investigar.'}
        </p>
      </header>

      <ul className="panel__metricas">
        <TarjetaMetrica valor={enCurso} texto="En curso" />
        <TarjetaMetrica valor={resueltas} texto="Resueltas" />
        <TarjetaMetrica valor={`${acierto}%`} texto="De acierto" />
        <TarjetaMetrica valor={puntaje} texto="Puntaje total" />
      </ul>

      <div className="panel__grilla">
        <UsoPlan />
        <GraficoEstados />
        <AltaInvestigacion />
      </div>
    </>
  )
}

export default ResumenPage
