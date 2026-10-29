import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../features/authSlice.js'
import investigacionesReducer from '../features/investigacionesSlice.js'
import casosReducer from '../features/casosSlice.js'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    investigaciones: investigacionesReducer,
    casos: casosReducer,
  },
})