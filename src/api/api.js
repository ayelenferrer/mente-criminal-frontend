import axios from 'axios'
import { store } from '../store/store.js'
import { cerrarSesion } from '../features/authSlice.js'

const MENSAJE_SIN_CONEXION =
  'No se pudo conectar con el servidor. Revisá tu conexión e intentá nuevamente.'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Antes de cada pedido: si hay token guardado, lo mandamos en el header
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// Después de cada respuesta con error
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    // Un 401 significa que el token venció o es inválido: cerramos la sesión
    // y ProtectedRoute lleva al login. En /auth/login un 401 es "credenciales incorrectas"
    const esLogin = error.config?.url?.includes('/auth/login')

    if (error.response?.status === 401 && !esLogin) {
      store.dispatch(cerrarSesion())
    }

    // Todos los componentes muestran error.response.data.message: lo completamos acá
    if (!error.response) {
      // Sin respuesta: no hay conexión o la API no está disponible
      error.response = { data: { message: MENSAJE_SIN_CONEXION } }
    } else if (Array.isArray(error.response.data?.error) && error.response.data.error.length > 0) {
      // Validación del backend: los detalles vienen en una lista aparte
      error.response.data.message = error.response.data.error
        .map((detalle) => detalle.message ?? detalle)
        .join(' ')
    }

    return Promise.reject(error)
  },
)

export default api
