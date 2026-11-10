import { createSlice } from '@reduxjs/toolkit'
import { cerrarSesion } from './authSlice.js'

const initialState = {
  items: [],
  total: 0,
  usadas: 0,
}

const investigacionesSlice = createSlice({
  name: 'investigaciones',
  initialState,
  reducers: {
    guardarInvestigaciones: (state, action) => {
      state.items = action.payload.investigaciones
      state.total = action.payload.total
      state.usadas = action.payload.usadas
    },
    // "usadas" no baja: la API cuenta las eliminadas para el límite del plan
    quitarInvestigacion: (state, action) => {
      state.items = state.items.filter((i) => i._id !== action.payload)
      state.total -= 1
    },
    reemplazarInvestigacion: (state, action) => {
      state.items = state.items.map((i) =>
        i._id === action.payload._id ? action.payload : i,
      )
    },
  },
  // Al cerrar sesión se vacía: el próximo usuario no ve datos del anterior
  extraReducers: (builder) => {
    builder.addCase(cerrarSesion, () => initialState)
  },
})

export const { guardarInvestigaciones, quitarInvestigacion, reemplazarInvestigacion } =
  investigacionesSlice.actions
export default investigacionesSlice.reducer