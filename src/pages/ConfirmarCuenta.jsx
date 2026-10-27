import { useEffect, useRef, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { useDispatch } from "react-redux"
import { api } from "../config/api.config"
import { guardarSesion } from "../features/auth.slice"

const ConfirmarCuenta = () => {
    const { token } = useParams()
    const dispatch = useDispatch()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(true)
    const [mensaje, setMensaje] = useState("")
    const [esError, setEsError] = useState(false)

    const yaLlamado = useRef(false)

    useEffect(() => {
        if (yaLlamado.current) return yaLlamado.current = true

        api.get(`/auth/confirmar/${token}`)
            .then((response) => {
                if (response.data.token) {
                    dispatch(guardarSesion({
                        token: response.data.token,
                        usuario: response.data.usuario
                    }))
                    navigate("/casos")
                } else {
                    setMensaje(response.data.message)
                }
            })
            .catch((err) => {
                setEsError(true)
                setMensaje(err.response?.data?.message || "No pudimos conectar con el servidor. Intenta de nuevo.") 
            })
            .finally(() => {
                setLoading(false)
            })
    }, [])

    return (
        <div className="pagina pagina-auth">
            <div className="papel">
                <h1>Confirmación de cuenta</h1>
                {loading && <p>Confirmando tu cuenta...</p>}
                {mensaje && <p className={esError ? "error-api" : ""}>{mensaje}</p>}
                {!loading && <Link to="/login">Ir a ingresar</Link>}
            </div>
        </div>
    )
}

export default ConfirmarCuenta