import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useDispatch } from 'react-redux'
import api from '../api/api.js'
import { guardarSesion } from '../features/authSlice.js'

const ConfirmarCuentaPage = () => {
    const { token } = useParams()
    const dispatch = useDispatch()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(true)
    const [mensaje, setMensaje] = useState('')
    const [esError, setEsError] = useState(false)

    const yaLlamado = useRef(false)

    useEffect(() => {
        if (yaLlamado.current) return
        yaLlamado.current = true

        api
            .get(`/auth/confirmar/${token}`)
            .then((respuesta) => {
                if (respuesta.data.token) {
                    dispatch(
                        guardarSesion({
                            token: respuesta.data.token,
                            usuario: respuesta.data.usuario,
                        }),
                    )
                    navigate('/dashboard', { replace: true })
                } else {
                    setMensaje(respuesta.data.message)
                }
            })
            .catch((error) => {
                setEsError(true)
                setMensaje(
                    error.response?.data?.message ||
                    'No se pudo conectar con el servidor. Intentá nuevamente.',
                )
            })
            .finally(() => {
                setLoading(false)
            })
    }, [])

        return (
        <main className="acceso">
            <Link to="/" className="acceso__marca">Mente Criminal</Link>

            <section className="ficha">
                <h1>Confirmación de cuenta</h1>

                {loading && <p className="ficha__bajada">Confirmando tu cuenta...</p>}

                {mensaje && (
                    <p className={esError ? 'alerta' : 'aviso'} role={esError ? 'alert' : 'status'}>
                        {mensaje}
                    </p>
                )}

                {!loading && (
                    <p className="ficha__pie">
                        <Link to="/login">Ir a iniciar sesión</Link>
                    </p>
                )}
            </section>
        </main>
    )
}

export default ConfirmarCuentaPage