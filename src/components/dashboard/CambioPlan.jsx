import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import api from '../../api/api.js'
import { actualizarUsuario } from '../../features/authSlice.js'
import { LIMITE_PLUS } from '../../utils/constantes.js'

const BENEFICIOS = [
  'Investigaciones ilimitadas',
  'Abrí casos nuevos sin preocuparte por el límite',
  'Las mismas reglas de juego: 3 pistas y un análisis con IA por caso',
]

// Solo se muestra a los usuarios plus: con premium no hay a qué cambiar
const CambioPlan = () => {
  const [confirmando, setConfirmando] = useState(false)
  const [cambiando, setCambiando] = useState(false)
  const [mensajeError, setMensajeError] = useState('')
  const dispatch = useDispatch()
  const usuario = useSelector((state) => state.auth.usuario)

  if (usuario?.plan === 'premium') {
    return null
  }

  const pasarAPremium = async () => {
    setMensajeError('')
    setCambiando(true)

    try {
      const respuesta = await api.patch(`/usuarios/${usuario.id}/plan`)
      dispatch(actualizarUsuario(respuesta.data.usuario))
    } catch (error) {
      // Si la API dice que ya es premium, sincronizamos el plan guardado
      if (error.response?.status === 409) {
        dispatch(actualizarUsuario({ plan: 'premium' }))
        return
      }

      setMensajeError(
        error.response?.data?.message ||
          'No se pudo cambiar el plan. Intentá nuevamente.',
      )
      setCambiando(false)
    }
  }

  return (
    <section className="panel__tarjeta panel__premium">
      <p className="panel__premium-insignia">Recomendado</p>
      <h2 className="panel__tarjeta-titulo">Pasate a premium</h2>
      <p className="panel__texto">
        Con el plan plus podés abrir hasta {LIMITE_PLUS} investigaciones. Con
        premium, todas las que quieras.
      </p>

      <ul className="panel__beneficios">
        {BENEFICIOS.map((beneficio) => (
          <li key={beneficio}>{beneficio}</li>
        ))}
      </ul>

      {confirmando ? (
        <div className="panel__confirmar">
          <p>¿Confirmás el cambio a premium? Se aplica al instante.</p>
          <div className="ficha__acciones">
            <button
              type="button"
              className="btn"
              onClick={pasarAPremium}
              disabled={cambiando}
            >
              {cambiando ? 'Cambiando plan...' : 'Sí, pasar a premium'}
            </button>
            <button
              type="button"
              className="ficha__btn-texto"
              onClick={() => setConfirmando(false)}
              disabled={cambiando}
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="btn" onClick={() => setConfirmando(true)}>
          Pasar a premium
        </button>
      )}

      {mensajeError && (
        <p className="auth__error" role="alert">
          {mensajeError}
        </p>
      )}
    </section>
  )
}

export default CambioPlan
