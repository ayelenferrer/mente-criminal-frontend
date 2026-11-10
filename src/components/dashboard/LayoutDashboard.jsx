import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import api from '../../api/api.js'
import { cerrarSesion } from '../../features/authSlice.js'
import { guardarInvestigaciones } from '../../features/investigacionesSlice.js'
import { guardarCasos } from '../../features/casosSlice.js'
import { guardarCategorias } from '../../features/categoriasSlice.js'
import Cargando from './Cargando.jsx'

// Cada sección define su pestaña del nav y cómo se ve mientras cargan los datos
const SECCIONES_JUGADOR = [
  {
    ruta: '/dashboard',
    texto: 'Resumen',
    exacta: true,
    carga: { texto: 'Revisando el archivo…', forma: 'resumen' },
  },
  {
    ruta: '/dashboard/casos',
    texto: 'Casos',
    carga: { texto: 'Buscando casos abiertos…', forma: 'fichas' },
  },
  {
    ruta: '/dashboard/investigaciones',
    texto: 'Mis investigaciones',
    carga: { texto: 'Buscando tus expedientes…', forma: 'fichas' },
  },
  {
    ruta: '/dashboard/plan',
    texto: 'Plan',
    carga: { texto: 'Consultando tu plan…', forma: 'tarjetas' },
  },
]

// El admin arma los casos del juego: tiene su propio panel
const SECCIONES_ADMIN = [
  {
    ruta: '/dashboard/admin/casos',
    texto: 'Casos',
    carga: { texto: 'Abriendo el archivo de casos…', forma: 'tarjetas' },
  },
  {
    ruta: '/dashboard/admin/nuevo',
    texto: 'Nuevo caso',
    carga: { texto: 'Preparando la mesa de trabajo…', forma: 'tarjetas' },
  },
  {
    ruta: '/dashboard/admin/categorias',
    texto: 'Categorías',
    carga: { texto: 'Ordenando las categorías…', forma: 'tarjetas' },
  },
  {
    ruta: '/dashboard/admin/usuarios',
    texto: 'Usuarios',
    carga: { texto: 'Abriendo el registro de usuarios…', forma: 'tarjetas' },
  },
]


// El jugador necesita sus investigaciones y los casos publicados;
// el admin, todos los casos (también los borradores) y las categorías
const cargarDatosJugador = () =>
  Promise.all([
    api.get('/investigaciones', { params: { limit: 50 } }),
    api.get('/casos', { params: { limit: 50 } }),
  ])

const cargarDatosAdmin = () =>
  Promise.all([
    api.get('/casos', { params: { limit: 50 } }),
    api.get('/categorias', { params: { limit: 50 } }),
  ])

// Carga los datos del dashboard una sola vez y los comparte con todas las secciones
const LayoutDashboard = () => {
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState('')
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const usuario = useSelector((state) => state.auth.usuario)

  const esAdmin = usuario?.rol === 'admin'
  const secciones = esAdmin ? SECCIONES_ADMIN : SECCIONES_JUGADOR

  // También reconoce las subrutas: /investigaciones/:id usa la carga de Mis investigaciones
  const seccionActual =
    secciones.find((seccion) =>
      seccion.exacta ? pathname === seccion.ruta : pathname.startsWith(seccion.ruta),
    ) ?? secciones[0]

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        if (esAdmin) {
          const [respuestaCasos, respuestaCategorias] = await cargarDatosAdmin()
          dispatch(guardarCasos(respuestaCasos.data.casos))
          dispatch(guardarCategorias(respuestaCategorias.data.categorias))
        } else {
          const [respuestaInvestigaciones, respuestaCasos] = await cargarDatosJugador()
          dispatch(guardarInvestigaciones(respuestaInvestigaciones.data))
          dispatch(guardarCasos(respuestaCasos.data.casos))
        }
      } catch (error) {
        setErrorCarga(
          error.response?.data?.message || 'No se pudieron cargar los datos del panel.',
        )
      } finally {
        setCargando(false)
      }
    }

    cargarDatos()
  }, [dispatch, esAdmin])

  const handleCerrarSesion = () => {
    dispatch(cerrarSesion())
    navigate('/login', { replace: true })
  }

  return (
    <div className="inicio panel">
      <header className="panel__barra">
        <div className="panel__barra-interior">
          <Link to="/" className="auth__logo">
            Mente <span>Criminal</span>
          </Link>

          <nav className="panel__nav" aria-label="Secciones del panel">
            {secciones.map((seccion) => (
              <NavLink
                key={seccion.ruta}
                to={seccion.ruta}
                end={seccion.exacta}
                className="panel__nav-enlace"
              >
                {seccion.texto}
              </NavLink>
            ))}
          </nav>

          <div className="panel__usuario">
            <span className="panel__avatar" aria-hidden="true">
              {usuario?.nombre?.charAt(0)}
            </span>
            <div className="panel__usuario-datos">
              <span className="panel__usuario-nombre">{usuario?.nombre}</span>
              {esAdmin ? (
                <span className="panel__insignia panel__insignia--admin">Administrador</span>
              ) : (
                <span className={`panel__insignia panel__insignia--${usuario?.plan}`}>
                  Plan {usuario?.plan}
                </span>
              )}
            </div>
            <button type="button" className="panel__salir" onClick={handleCerrarSesion}>
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="panel__contenido">
        {cargando && (
          <Cargando texto={seccionActual.carga.texto} forma={seccionActual.carga.forma} />
        )}
        {errorCarga && (
          <p className="auth__error" role="alert">
            {errorCarga}
          </p>
        )}
        {!cargando && !errorCarga && <Outlet />}
      </main>
    </div>
  )
}

export default LayoutDashboard
