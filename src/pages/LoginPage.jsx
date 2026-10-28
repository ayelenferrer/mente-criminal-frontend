import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useDispatch } from 'react-redux'
import { useForm } from 'react-hook-form'
import api from '../api/api.js'
import { guardarSesion } from '../features/authSlice.js'

const LoginPage = () => {
  const [mensajeError, setMensajeError] = useState('')
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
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
    <main>
      <h1>Mente Criminal</h1>
      <p>Investigá el caso. Encontrá al culpable.</p>

      <h2>Iniciar sesión</h2>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <label htmlFor="email">Correo electrónico</label>
        <input
          id="email"
          type="email"
          {...register('email', {
            required: 'Ingresá tu correo electrónico.',
          })}
        />
        {errors.email && <p>{errors.email.message}</p>}

        <label htmlFor="password">Contraseña</label>
        <input
          id="password"
          type="password"
          {...register('password', {
            required: 'Ingresá tu contraseña.',
          })}
        />
        {errors.password && <p>{errors.password.message}</p>}

        {mensajeError && <p role="alert">{mensajeError}</p>}

        <button type="submit" disabled={!isValid || isSubmitting}>
          {isSubmitting ? 'Ingresando...' : 'Entrar'}
        </button>
      </form>

      <p>
        ¿Todavía no tenés cuenta? <Link to="/registro">Registrate</Link>
      </p>
    </main>
  )
}

export default LoginPage