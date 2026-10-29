import axios from 'axios'

const api = axios.create({
  baseURL: 'https://mente-criminal-api.vercel.app/v1',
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

export default api