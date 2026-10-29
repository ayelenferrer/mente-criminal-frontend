import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router'
import api from '../api/api.js'
import { cerrarSesion } from '../features/authSlice.js'
import { guardarInvestigaciones } from '../features/investigacionesSlice.js'
import { guardarCasos } from '../features/casosSlice.js'
import ListadoInvestigaciones from '../components/dashboard/ListadoInvestigaciones.jsx'

const DashboardPage = () => {
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState('')
  const dispatch = useDispatch()
  const navigate = useNavigate()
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

  const handleCerrarSesion = () => {
    dispatch(cerrarSesion())
    navigate('/login', { replace: true })
  }

  return (
    <main>
      <h1>Mente Criminal</h1>
      <h2>Panel de investigaciones</h2>

      <p>
        Hola, {usuario?.nombre}. Tu plan: {usuario?.plan}
      </p>

      <button type="button" onClick={handleCerrarSesion}>
        Cerrar sesión
      </button>

      <h2>Mis investigaciones</h2>

      {cargando && <p>Cargando...</p>}
      {errorCarga && <p role="alert">{errorCarga}</p>}
      {!cargando && !errorCarga && <ListadoInvestigaciones />}
    </main>
  )
}

export default DashboardPage