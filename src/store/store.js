import { configureStore } from "@reduxjs/toolkit"
import authReducer from "../features/auth.slice"
import categoriasReducer from "../features/categorias.slice"
import casosReducer from "../features/casos.slice"

export const store = configureStore({
    reducer: {
        auth: authReducer,
        categorias: categoriasReducer,
        casos: casosReducer
    }
})

// Cada vez que cambia el estado, guarda o borra la sesión en localStorage
store.subscribe(() => {
    const { token, usuario } = store.getState().auth
    if (token) {
        localStorage.setItem('token', token)
        localStorage.setItem('usuario', JSON.stringify(usuario))
    } else {
        localStorage.removeItem('token')
        localStorage.removeItem('usuario')
    }
})