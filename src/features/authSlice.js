import { createSlice } from '@reduxjs/toolkit'
import { tokenVigente } from '../utils/token.js'

const leerUsuarioGuardado = () => {
  try {
    return JSON.parse(localStorage.getItem('usuario'))
  } catch {
    return null
  }
}

// Al abrir la app: si el token guardado ya venció, la sesión arranca vacía
const cargarSesion = () => {
  const token = localStorage.getItem('token')

  if (!tokenVigente(token)) {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    return { token: null, usuario: null }
  }

  return { token, usuario: leerUsuarioGuardado() }
}

const authSlice = createSlice({
  name: 'auth',
  initialState: cargarSesion(),
  reducers: {
    guardarSesion: (state, action) => {
      const { token, usuario } = action.payload
      state.token = token
      state.usuario = usuario
      localStorage.setItem('token', token)
      localStorage.setItem('usuario', JSON.stringify(usuario))
    },
    cerrarSesion: (state) => {
      state.token = null
      state.usuario = null
      localStorage.removeItem('token')
      localStorage.removeItem('usuario')
    },
    // Mezcla los datos nuevos con los que ya había (la API del plan no devuelve el rol)
    actualizarUsuario: (state, action) => {
      const usuario = { ...state.usuario, ...action.payload }
      state.usuario = usuario
      localStorage.setItem('usuario', JSON.stringify(usuario))
    },
  },
})

export const { guardarSesion, cerrarSesion, actualizarUsuario } = authSlice.actions
export default authSlice.reducer
