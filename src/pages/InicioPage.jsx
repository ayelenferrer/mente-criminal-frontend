import { Link } from 'react-router'

const HomePage = () => {
  return (
    <main>
      <h1>Mente Criminal</h1>

      <p>Investigá el caso. Encontrá al culpable.</p>

      <p>
        Analizá las pruebas, interrogá a los sospechosos
        y descubrí la verdad detrás de cada investigación.
      </p>

      <nav>
        <Link to="/login">Iniciar sesión</Link>
        {' | '}
        <Link to="/registro">Registrarse</Link>
      </nav>
    </main>
  )
}

export default HomePage