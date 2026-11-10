import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { joiResolver } from '@hookform/resolvers/joi'
import api from '../api/api.js'
import { esquemaEliminarUsuario } from '../validators/usuarios.validators.js'

// El admin elimina cuentas por email (por ejemplo, de prueba o abandonadas).
// La API no deja eliminar cuentas admin
const UsuariosPage = () => {
  // Email que está esperando la confirmación
  const [pendiente, setPendiente] = useState('')
  const [eliminando, setEliminando] = useState(false)
  const [mensajeError, setMensajeError] = useState('')
  const [mensajeExito, setMensajeExito] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm({
    resolver: joiResolver(esquemaEliminarUsuario),
    mode: 'onChange',
    defaultValues: { email: '' },
  })

  // El aviso de éxito se va solo a los 4 segundos (lo que dura su animación en el CSS)
  useEffect(() => {
    if (!mensajeExito) return

    const temporizador = setTimeout(() => setMensajeExito(''), 4000)
    return () => clearTimeout(temporizador)
  }, [mensajeExito])

  // Primer paso: no elimina, solo pide confirmación
  const pedirConfirmacion = ({ email }) => {
    setMensajeError('')
    setMensajeExito('')
    setPendiente(email.trim())
  }

  const eliminar = async () => {
    setMensajeError('')
    setEliminando(true)

    try {
      // encodeURIComponent: el email lleva "@" y puntos, y va dentro de la URL
      const respuesta = await api.delete(`/usuarios/email/${encodeURIComponent(pendiente)}`)
      setMensajeExito(`Se eliminó la cuenta ${respuesta.data.email}.`)
      setPendiente('')
      reset()
    } catch (error) {
      setMensajeError(error.response?.data?.message || 'No se pudo eliminar el usuario.')
      setPendiente('')
    } finally {
      setEliminando(false)
    }
  }

  return (
    <>
      <header className="panel__encabezado">
        <p className="inicio__eyebrow">Administración</p>
        <h1 className="panel__titulo">Usuarios</h1>
        <p className="panel__bajada">
          Eliminá cuentas de jugadores, por ejemplo de prueba o abandonadas. Las cuentas de
          administrador no se pueden eliminar.
        </p>
      </header>

      <section className="panel__tarjeta usuarios__tarjeta">
        <h2 className="panel__tarjeta-titulo">Eliminar una cuenta</h2>

        {pendiente ? (
          <div className="ficha__confirmar" role="alertdialog" aria-label="Confirmar eliminación">
            <p>
              ¿Eliminar la cuenta <strong>{pendiente}</strong>? La persona ya no va a poder
              entrar y no se puede deshacer.
            </p>
            <div className="ficha__acciones">
              <button
                type="button"
                className="ficha__btn-peligro"
                onClick={eliminar}
                disabled={eliminando}
              >
                {eliminando ? 'Eliminando...' : 'Sí, eliminar cuenta'}
              </button>
              <button
                type="button"
                className="ficha__btn-texto"
                onClick={() => setPendiente('')}
                disabled={eliminando}
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <form className="panel__form" onSubmit={handleSubmit(pedirConfirmacion)} noValidate>
            <div className="panel__campo">
              <label htmlFor="email-usuario">Correo de la cuenta</label>
              <input
                id="email-usuario"
                type="email"
                placeholder="jugador@correo.com"
                {...register('email')}
              />
              {errors.email && <p className="auth__campo-error">{errors.email.message}</p>}
            </div>

            <button type="submit" className="btn" disabled={!isValid}>
              Eliminar usuario
            </button>
          </form>
        )}

        {mensajeError && (
          <p className="auth__error" role="alert">
            {mensajeError}
          </p>
        )}
        {mensajeExito && (
          <p className="panel__exito panel__aviso-temporal" role="status">
            {mensajeExito}
          </p>
        )}
      </section>
    </>
  )
}

export default UsuariosPage
