import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router'
import { cerrarSesion } from '../features/authSlice.js'

const DashboardPage = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const usuario = useSelector((state) => state.auth.usuario)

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

      <p>Desde acá vas a poder gestionar tus investigaciones.</p>

      <button type="button" onClick={handleCerrarSesion}>
        Cerrar sesión
      </button>
    </main>
  )
}

export default DashboardPage