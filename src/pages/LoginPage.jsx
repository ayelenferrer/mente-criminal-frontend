import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useDispatch } from 'react-redux'
import { useForm } from 'react-hook-form'
import { joiResolver } from '@hookform/resolvers/joi'
import api from '../api/api.js'
import { guardarSesion } from '../features/authSlice.js'
import { esquemaLogin } from '../validators/auth.validators.js'
import AuthLayout from '../components/AuthLayout.jsx'

const LoginPage = () => {
  const [mensajeError, setMensajeError] = useState('')
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    resolver: joiResolver(esquemaLogin),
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
    <AuthLayout
      etiqueta="Identificación de agente"
      titulo="Iniciar sesión"
      subtitulo="> Ingresá tus credenciales para abrir tus casos."
    >
      <form className="auth__form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {mensajeError && (
          <p className="auth__error" role="alert">
            {mensajeError}
          </p>
        )}

        <div className="auth__campo">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            {...register('email')}
          />
          {errors.email && (
            <p className="auth__campo-error">{errors.email.message}</p>
          )}
        </div>

        <div className="auth__campo">
          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            {...register('password')}
          />
          {errors.password && (
            <p className="auth__campo-error">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          className="btn auth__btn"
          disabled={!isValid || isSubmitting}
        >
          {isSubmitting ? 'Ingresando...' : 'Entrar'}
        </button>
      </form>

      <p className="auth__pie">
        ¿No tenés cuenta? <Link to="/registro">Crear cuenta gratis</Link>
      </p>
    </AuthLayout>
  )
}

export default LoginPage