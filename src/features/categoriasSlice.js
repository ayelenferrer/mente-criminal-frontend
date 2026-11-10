import { createSlice } from '@reduxjs/toolkit'
import { cerrarSesion } from './authSlice.js'

const initialState = {
  items: [],
}

const categoriasSlice = createSlice({
  name: 'categorias',
  initialState,
  reducers: {
    guardarCategorias: (state, action) => {
      state.items = action.payload
    },
    agregarCategoria: (state, action) => {
      state.items.push(action.payload)
    },
    // Reemplaza una categoría de la lista por su versión editada
    reemplazarCategoria: (state, action) => {
      state.items = state.items.map((categoria) =>
        categoria._id === action.payload._id ? action.payload : categoria,
      )
    },
    quitarCategoria: (state, action) => {
      state.items = state.items.filter((categoria) => categoria._id !== action.payload)
    },
  },
  // Al cerrar sesión se vacía junto con el resto del estado
  extraReducers: (builder) => {
    builder.addCase(cerrarSesion, () => initialState)
  },
})

export const { guardarCategorias, agregarCategoria, reemplazarCategoria, quitarCategoria } =
  categoriasSlice.actions
export default categoriasSlice.reducer