import axios from 'axios'

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL
})

// Agrega el token a cada request si hay sesión iniciada
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})