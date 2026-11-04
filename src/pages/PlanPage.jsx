import { useSelector } from 'react-redux'
import UsoPlan from '../components/dashboard/UsoPlan.jsx'
import CambioPlan from '../components/dashboard/CambioPlan.jsx'
import ComparacionPlanes from '../components/dashboard/ComparacionPlanes.jsx'
import PlanActivo from '../components/dashboard/PlanActivo.jsx'
import { LIMITE_PLUS } from '../utils/constantes.js'

const PlanPage = () => {
  const plan = useSelector((state) => state.auth.usuario?.plan)
  const esPremium = plan === 'premium'

  return (
    <>
      <header className="panel__encabezado">
        <p className="inicio__eyebrow">Mi plan</p>
        <h1 className="panel__titulo">
          {esPremium ? 'Plan premium activo' : 'Plan plus'}
        </h1>
        <p className="panel__bajada">
          {esPremium
            ? 'Podés abrir todas las investigaciones que quieras.'
            : `Tenés hasta ${LIMITE_PLUS} investigaciones. Las eliminadas también cuentan.`}
        </p>
      </header>

      {/* Plus compara y puede cambiar; premium ve lo que ya tiene */}
      <div className="panel__grilla panel__grilla--plan">
        {esPremium ? (
          <PlanActivo />
        ) : (
          <>
            <ComparacionPlanes />
            <CambioPlan />
          </>
        )}
        <UsoPlan />
      </div>
    </>
  )
}

export default PlanPage
