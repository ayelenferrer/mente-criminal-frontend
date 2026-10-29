import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import api from '../api/api.js'
import { guardarInvestigaciones } from '../features/investigacionesSlice.js'
import { guardarCasos } from '../features/casosSlice.js'
import ListadoInvestigaciones from '../components/dashboard/ListadoInvestigaciones.jsx'
import UsoPlan from '../components/dashboard/UsoPlan.jsx'
import GraficoEstados from '../components/dashboard/GraficoEstados.jsx'
import AltaInvestigacion from '../components/dashboard/AltaInvestigacion.jsx'

const DashboardPage = () => {
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState('')
  const dispatch = useDispatch()
  const usuario = useSelector((state) => state.auth.usuario)

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const [respuestaInvestigaciones, respuestaCasos] = await Promise.all([
          api.get('/investigaciones', { params: { limit: 50 } }),
          api.get('/casos', { params: { limit: 50 } }),
        ])

        dispatch(guardarInvestigaciones(respuestaInvestigaciones.data))
        dispatch(guardarCasos(respuestaCasos.data.casos))
      } catch (error) {
        setErrorCarga(
          error.response?.data?.message ||
            'No se pudieron cargar tus investigaciones.',
        )
      } finally {
        setCargando(false)
      }
    }

    cargarDatos()
  }, [dispatch])

  return (
    <main>
      <h1>Panel de investigaciones</h1>

      <p>
        Hola, {usuario?.nombre}. Tu plan: {usuario?.plan}
      </p>

      {cargando && <p>Cargando...</p>}
      {errorCarga && <p role="alert">{errorCarga}</p>}

      {!cargando && !errorCarga && (
        <>
          <UsoPlan />

          <AltaInvestigacion />

          <GraficoEstados />

          <h2>Mis investigaciones</h2>
          <ListadoInvestigaciones />
        </>
      )}
    </main>
  )
}

export default DashboardPage