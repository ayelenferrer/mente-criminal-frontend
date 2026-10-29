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
  },
})

export const { guardarCasos } = casosSlice.actions
export default casosSlice.reducer