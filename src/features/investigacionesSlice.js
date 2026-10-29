import { createSlice } from '@reduxjs/toolkit'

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
  },
})

export const { guardarInvestigaciones } = investigacionesSlice.actions
export default investigacionesSlice.reducer