import { useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useDispatch } from 'react-redux'
import api from '../api/api.js'
import { guardarSesion } from '../features/authSlice.js'

// Atiende el enlace del correo: confirma la cuenta y redirige
const ConfirmarCuentaPage = () => {
    const { token } = useParams()
    const dispatch = useDispatch()
    const navigate = useNavigate()

    // StrictMode ejecuta los efectos dos veces en desarrollo; sin esta marca la
    // segunda llamada recibe "cuenta ya confirmada" y te manda al login.
    const yaLlamado = useRef(false)

    useEffect(() => {
        if (!token || yaLlamado.current) return
        yaLlamado.current = true

        api
            .get(`/auth/confirmar/${token}`)
            .then((respuesta) => {
                // Si la cuenta ya estaba confirmada, el backend no devuelve token
                if (respuesta.data.token) {
                    dispatch(
                        guardarSesion({
                            token: respuesta.data.token,
                            usuario: respuesta.data.usuario,
                        }),
                    )
                    navigate('/dashboard', { replace: true })
                } else {
                    navigate('/login', { replace: true })
                }
            })
            .catch(() => {
                navigate('/login', { replace: true })
            })
    }, [token, dispatch, navigate])

    return (
        <main className="inicio no-encontrada">
            <div className="inicio__contenedor">
                <p className="inicio__eyebrow">Confirmación de cuenta</p>
                <h1 className="inicio__titulo">
                    Confirmando
                    <span>tu cuenta...</span>
                </h1>
            </div>
        </main>
    )
}

export default ConfirmarCuentaPage