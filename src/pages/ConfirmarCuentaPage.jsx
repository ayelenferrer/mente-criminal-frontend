import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { useDispatch } from 'react-redux'
import api from '../api/api.js'
import { guardarSesion } from '../features/authSlice.js'

const ConfirmarCuentaPage = () => {
    const { token } = useParams()
    const { state } = useLocation()
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const [mensaje, setMensaje] = useState('')

    // StrictMode ejecuta los efectos dos veces en desarrollo; sin esta marca la
    // segunda llamada recibe "cuenta ya confirmada" y te manda al login.
    const yaLlamado = useRef(false)

    // Si la URL trae token (link del email), confirma la cuenta y redirige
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
    }, [])

    const reenviarEmail = async () => {
        try {
            const respuesta = await api.post('/auth/reenviar-confirmacion', {
                email: state?.email,
            })
            setMensaje(respuesta.data.message)
        } catch (error) {
            setMensaje(
                error.response?.data?.message ||
                'No se pudo reenviar el email. Intentá nuevamente.',
            )
        }
    }

    // Con token en la URL (link del email) no se muestra nada: solo confirma y redirige
    if (token) return null

    return (
        <main className="acceso">
            <Link to="/" className="acceso__marca">Mente Criminal</Link>

            <section className="ficha">
                <h1>Confirmar cuenta</h1>
                <p className="ficha__bajada">Revisá tu email para confirmar la cuenta.</p>

                <button type="button" className="btn btn--secundario" onClick={reenviarEmail}>
                    Reenviar email
                </button>

                {mensaje && <p className="aviso" role="status">{mensaje}</p>}

                <p className="ficha__pie">
                    <Link to="/login">Ir a iniciar sesión</Link>
                </p>
            </section>
        </main>
    )
}

export default ConfirmarCuentaPage