import { Navigate, Outlet } from 'react-router'
import { useSelector } from 'react-redux'

// Deja pasar solo a usuarios con rol admin; al resto lo manda al dashboard
const AdminRoute = () => {
  const usuario = useSelector((state) => state.auth.usuario)

  if (usuario?.rol !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

export default AdminRoute