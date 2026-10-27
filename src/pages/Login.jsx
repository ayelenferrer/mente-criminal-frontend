import { useState } from "react"
import { useForm } from "react-hook-form"
import { joiResolver } from "@hookform/resolvers/joi"
import { Link, useNavigate } from "react-router"
import { useDispatch } from "react-redux"
import { loginSchema } from "../validators/auth.validators"
import { api } from "../config/api.config"
import { guardarSesion } from "../features/auth.slice"

const Login = () => {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const [loading, setLoading] = useState(false)
    const [errorApi, setErrorApi] = useState("")

    const {
        register,
        handleSubmit,
        formState: { errors, isValid },
    } = useForm({
        resolver: joiResolver(loginSchema),
        mode: "onChange"
    })

    const procesarForm = (data) => {
        setLoading(true)
        setErrorApi("")

        api.post("/auth/login", data)
            .then((response) => {
                dispatch(guardarSesion({
                    token: response.data.token,
                    usuario: response.data.usuario
                }))
                navigate("/casos")
            })
            .catch((err) => {
                setErrorApi(err.response?.data?.message || "No pudimos conectar con el servido. Intenta de nuevo.")
            })
            .finally(() => {
                setLoading(false)
            })
    }

    return (
        <div className="pagina pagina-auth">
            <form className="papel formulario" onSubmit={handleSubmit(procesarForm)}>
                <h1>Ingresar</h1>

                <div className="form-group">
                    <label htmlFor="email">Email:</label>
                    <input {...register("email")} type="email" id="email" />
                    <span className="error">{errors.email?.message}</span>
                </div>

                <div className="form-group">
                    <label htmlFor="password">Contraseña:</label>
                    <input {...register("password")} type="password" id="password" />
                    <span className="error">{errors.password?.message}</span>
                </div>

                {errorApi && <p className="error-api">{errorApi}</p>}

                <button className="btn" disabled={!isValid || loading}>
                    {loading ? "Ingresando..." : "Ingresar"}
                </button>

                <p>¿No tenés cuenta? <Link to="/registro">Registrate acá</Link></p>
            </form>
        </div>
    )
}

export default Login