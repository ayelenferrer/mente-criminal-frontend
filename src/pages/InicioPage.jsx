import { Link } from 'react-router'
import { useSelector } from 'react-redux'

const Inicio = () => {

  const token = useSelector(state => state.auth.token)

  return (
    <main>
      <h1>Mente Criminal</h1>

      <p>Investigá el caso. Encontrá al culpable.</p>

      <p>
        Analizá las pruebas, interrogá a los sospechosos
        y descubrí la verdad detrás de cada investigación.
      </p>

      <nav>
        {token ? (
          <Link to="/casos">Ir a los casos</Link>
        ) : (
          <>
            <Link to="/login">Entrar</Link>
            {' | '}
            <Link to="/registro">Crear cuenta</Link>
          </>
        )}
      </nav>
    </main>
  )
}

export default Inicio