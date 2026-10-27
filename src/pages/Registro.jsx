import { useState } from "react"
import { useForm } from "react-hook-form"
import { joiResolver } from "@hookform/resolvers/joi"
import { Link } from "react-router"
import { registroSchema } from "../validators/auth.validators"
import { api } from "../config/api.config"

const Registro = () => {
    const [loading, setLoading] = useState(false)
    const [errorApi, setErrorApi] = useState("")
    const [exito, setExito] = useState("")

    const {
        register,
        handleSubmit,
        formState: { errors, isValid },
    } = useForm({
        resolver: joiResolver(registroSchema),
        mode: "onChange"
    })

    const procesarForm = (data) => {
        setLoading(true)
        setErrorApi("")

        api.post("/auth/register", data)
            .then((response) => {
                setExito(response.data.message)
            })
            .catch((err) => {
                setErrorApi(err.response.data?.message || "No pudimos conectar con el servidor. Intenta de nuevo.")
            })
            .finally(() => {
                setLoading(false)
            })
    }

    if (exito) {
        return (
            <div className="pagina pagina-auth">
                <div className="papel">
                    <h1>¡Casi listo!</h1>
                    <p>{exito}</p>
                    <Link to="/">Ir a ingresar</Link>
                </div>
            </div>
        )
    }

    return (
        <div className="pagina pagina-auth">
            <form className="papel formulario" onSubmit={handleSubmit(procesarForm)}>
                <h1>Crear cuenta</h1>

                <div className="form-group">
                    <label htmlFor="nombre">Nombre:</label>
                    <input {...register("nombre")} type="text" id="nombre" />
                    <span className="error">{errors.nombre?.message}</span>
                </div>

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

                <div className="form-group">
                    <label htmlFor="repeatPassword">Repetir contraseña:</label>
                    <input {...register("repeatPassword")} type="password" id="repeatPassword" />
                    <span className="error">{errors.repeatPassword?.message}</span>
                </div>

                {errorApi && <p className="error-api">{errorApi}</p>}

                <button className="btn" disabled={!isValid || loading}>
                    {loading ? "Creando..." : "Registrarme"}
                </button>

                <p>¿Ya tenés cuenta? <Link to="/login">Ingresá acá</Link></p>
            </form>
        </div>
    )
}

export default Registro