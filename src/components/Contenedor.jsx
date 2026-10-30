import { Link, Outlet, useNavigate } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import { cerrarSesion } from '../features/authSlice.js'

const Contenedor = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const token = useSelector((state) => state.auth.token)

  const handleCerrarSesion = () => {
    dispatch(cerrarSesion())
    navigate('/login', { replace: true })
  }

  return (
    <>
      {token && (
        <header>
          <Link to="/">Mente Criminal</Link>

          <button type="button" onClick={handleCerrarSesion}>
            Cerrar sesión
          </button>
        </header>
      )}

      <Outlet />
    </>
  )
}

export default Contenedor