import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useDispatch } from 'react-redux'
import { useForm } from 'react-hook-form'
import api from '../api/api.js'
import { guardarSesion } from '../features/authSlice.js'
import { joiResolver } from '@hookform/resolvers/joi'
import { loginSchema } from '../validators/auth.validators.js'

const LoginPage = () => {
    const [mensajeError, setMensajeError] = useState('')
    const dispatch = useDispatch()
    const navigate = useNavigate()

    const {
        register,
        handleSubmit,
        formState: { errors, isValid, isSubmitting },
    } = useForm({
        resolver: joiResolver(loginSchema),
        mode: 'onChange',
        defaultValues: {
            email: '',
            password: '',
        },
    })

    const onSubmit = async (datos) => {
        setMensajeError('')

        try {
            const respuesta = await api.post('/auth/login', datos)

            dispatch(
                guardarSesion({
                    token: respuesta.data.token,
                    usuario: respuesta.data.usuario,
                }),
            )
            navigate('/dashboard', { replace: true })
        } catch (error) {
            setMensajeError(
                error.response?.data?.message ||
                'No se pudo iniciar sesión. Intentá nuevamente.',
            )
        }
    }

    return (
        <main className="acceso">
            <Link to="/" className="acceso__marca">Mente Criminal</Link>

            <section className="ficha">
                <h1>Entrar</h1>
                <p className="ficha__bajada">Seguí con tus investigaciones.</p>

                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <div className="campo">
                        <label htmlFor="email">Correo electrónico</label>
                        <input
                            id="email"
                            type="email"
                            autoComplete="email"
                            {...register('email')}
                        />
                        {errors.email && <p className="campo__error">{errors.email.message}</p>}
                    </div>

                    <div className="campo">
                        <label htmlFor="password">Contraseña</label>
                        <input
                            id="password"
                            type="password"
                            autoComplete="current-password"
                            {...register('password')}
                        />
                        {errors.password && <p className="campo__error">{errors.password.message}</p>}
                    </div>

                    {mensajeError && <p className="alerta" role="alert">{mensajeError}</p>}

                    <button type="submit" className="btn" disabled={!isValid || isSubmitting}>
                        {isSubmitting ? 'Ingresando...' : 'Entrar'}
                    </button>
                </form>

                <p className="ficha__pie">
                    ¿Todavía no tenés cuenta? <Link to="/registro">Registrate</Link>
                </p>
            </section>
        </main>
    )
}

export default LoginPage