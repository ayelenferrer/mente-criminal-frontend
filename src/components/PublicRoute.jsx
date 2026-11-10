import { Navigate, Outlet } from 'react-router'
import { useSelector } from 'react-redux'

// Inverso de ProtectedRoute: con la sesión iniciada, login y registro llevan al dashboard
const PublicRoute = () => {
  const token = useSelector((state) => state.auth.token)

  if (token) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

export default PublicRoute
