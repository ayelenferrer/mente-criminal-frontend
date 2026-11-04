import axios from 'axios'
import { store } from '../store/store.js'
import { cerrarSesion } from '../features/authSlice.js'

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

// Después de cada respuesta: un 401 significa que el token venció o es inválido,
// así que cerramos la sesión y ProtectedRoute lleva al login.
// En /auth/login un 401 es "credenciales incorrectas", ahí no se cierra nada
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const esLogin = error.config?.url?.includes('/auth/login')

    if (error.response?.status === 401 && !esLogin) {
      store.dispatch(cerrarSesion())
    }

    return Promise.reject(error)
  },
)

export default api
