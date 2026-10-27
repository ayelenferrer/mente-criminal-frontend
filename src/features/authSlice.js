import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  token: localStorage.getItem('token'),
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    guardarSesion: (state, action) => {
      state.token = action.payload
      localStorage.setItem('token', action.payload)
    },
    cerrarSesion: (state) => {
      state.token = null
      localStorage.removeItem('token')
    },
  },
})

export const { guardarSesion, cerrarSesion } = authSlice.actions
export default authSlice.reducer