import { createSlice } from '@reduxjs/toolkit'

const leerUsuarioGuardado = () => {
  try {
    return JSON.parse(localStorage.getItem('usuario'))
  } catch {
    return null
  }
}

const initialState = {
  token: localStorage.getItem('token'),
  usuario: leerUsuarioGuardado(),
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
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
  },
})

export const { guardarSesion, cerrarSesion } = authSlice.actions
export default authSlice.reducer