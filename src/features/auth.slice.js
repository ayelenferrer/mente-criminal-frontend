import { createSlice } from "@reduxjs/toolkit";

const leerUsuarioGuardado = () => {
    try {
        return JSON.parse(localStorage.getItem('usuario'))
    } catch {
        return null
    }
}


const initialState = {
    token: localStorage.getItem('token'),
    usuario: leerUsuarioGuardado()
}

export const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        guardarSesion: (state, action) => {
            state.token = action.payload.token
            state.usuario = action.payload.usuario
        },
        cerrarSesion: (state) => {
            state.token = null
            state.usuario = null
        }
    }
});


export const { guardarSesion, cerrarSesion } = authSlice.actions;
export default authSlice.reducer;