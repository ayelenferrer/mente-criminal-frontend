
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useForm } from 'react-hook-form'
import { joiResolver } from '@hookform/resolvers/joi'
import api from '../api/api.js'
import { esquemaRegistro } from '../validators/auth.validators.js'

const RegistroPage = () => {
    const navigate = useNavigate()
    const [mensajeError, setMensajeError] = useState('')

    const {
        register,
        handleSubmit,
        formState: { errors, isValid, isSubmitting, dirtyFields },
    } = useForm({
        resolver: joiResolver(esquemaRegistro),
        mode: 'onChange',
        defaultValues: {
            nombre: '',
            email: '',
            password: '',
            repeatPassword: '',
        },
    })

    const onSubmit = async (datos) => {
        setMensajeError('')

        try {
            await api.post('/auth/register', datos)
            navigate('/confirmar-cuenta', { state: { email: datos.email } })
        } catch (error) {
            const estado = error.response?.status
            const mensajeAPI = error.response?.data?.message

            let mensaje = 'No se pudo crear la cuenta. Intentá nuevamente.'

            if (estado === 400) {
                mensaje =
                    'Revisá los datos ingresados. Verificá que el nombre, el correo y la contraseña cumplan los requisitos.'
            } else if (estado === 409) {
                mensaje = 'Ya existe una cuenta registrada con ese correo electrónico.'
            } else if (!error.response) {
                mensaje = 'No se pudo conectar con el servidor. Revisá tu conexión e intentá nuevamente.'
            } else if (mensajeAPI) {
                mensaje = mensajeAPI
            }

            setMensajeError(mensaje)
        }
    }

    return (
        <main className="acceso">
            <Link to="/" className="acceso__marca">Mente Criminal</Link>

            <section className="ficha">
                <h1>Crear cuenta</h1>
                <p className="ficha__bajada">Empezá a resolver casos.</p>

                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <div className="campo">
                        <label htmlFor="nombre">Nombre</label>
                        <input
                            id="nombre"
                            type="text"
                            autoComplete="name"
                            {...register('nombre')}
                        />
                        {errors.nombre && <p className="campo__error">{errors.nombre.message}</p>}
                    </div>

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
                            autoComplete="new-password"
                            {...register('password', { deps: ['repeatPassword'] })}
                        />
                        {errors.password ? (
                            <p className="campo__error">{errors.password.message}</p>
                        ) : (
                            <p className="campo__ayuda">
                                Mínimo 6 caracteres, con al menos una letra y un número.
                            </p>
                        )}
                    </div>

                    <div className="campo">
                        <label htmlFor="repeatPassword">Repetir contraseña</label>
                        <input
                            id="repeatPassword"
                            type="password"
                            autoComplete="new-password"
                            {...register('repeatPassword')}
                        />
                        {errors.repeatPassword && dirtyFields.repeatPassword && (
                            <p className="campo__error">{errors.repeatPassword.message}</p>
                        )}
                    </div>

                    {mensajeError && <p className="alerta" role="alert">{mensajeError}</p>}

                    <button type="submit" className="btn" disabled={!isValid || isSubmitting}>
                        {isSubmitting ? 'Creando cuenta...' : 'Crear cuenta'}
                    </button>
                </form>

                <p className="ficha__pie">
                    ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
                </p>
            </section>
        </main>
    )
}

export default RegistroPage
