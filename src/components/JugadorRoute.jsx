import { Navigate, Outlet } from 'react-router'
import { useSelector } from 'react-redux'

// Inverso de AdminRoute: las secciones del jugador no son para el admin
const JugadorRoute = () => {
  const usuario = useSelector((state) => state.auth.usuario)

  if (usuario?.rol === 'admin') {
    return <Navigate to="/dashboard/admin/casos" replace />
  }

  return <Outlet />
}

export default JugadorRoute