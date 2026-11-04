import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  items: [],
}

const casosSlice = createSlice({
  name: 'casos',
  initialState,
  reducers: {
    guardarCasos: (state, action) => {
      state.items = action.payload
    },
    // Reemplaza un caso de la lista por su versión actualizada
    reemplazarCaso: (state, action) => {
      state.items = state.items.map((caso) =>
        caso._id === action.payload._id ? action.payload : caso,
      )
    },
    quitarCaso: (state, action) => {
      state.items = state.items.filter((caso) => caso._id !== action.payload)
    },
    agregarCaso: (state, action) => {
      state.items.unshift(action.payload)
    },
  },
})

export const { guardarCasos, reemplazarCaso, quitarCaso, agregarCaso } = casosSlice.actions
export default casosSlice.reducer