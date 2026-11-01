import { Link } from 'react-router'

const PASOS = [
  'Elegí un caso según su dificultad',
  'Investigá con pistas y la ayuda de la IA',
  'Acusá al culpable: tenés una sola oportunidad',
]

// Usa también la clase "inicio" para compartir fondo, barra y botones con la portada
const AuthLayout = ({ etiqueta, titulo, subtitulo, children }) => {
  return (
    <main className="inicio auth">
      <header className="inicio__barra">
        <div className="inicio__contenedor inicio__barra-interior">
          <Link to="/" className="auth__logo">
            Mente <span>Criminal</span>
          </Link>
          <Link to="/" className="inicio__enlace">
            ← Volver al inicio
          </Link>
        </div>
      </header>

      <div className="inicio__contenedor auth__grilla">
        <section className="auth__marca">
          <p className="inicio__eyebrow">Acceso de investigadores</p>

          <p className="auth__lema">
            Tu próximo caso
            <span>te está esperando.</span>
          </p>

          <ol className="auth__pasos">
            {PASOS.map((paso, indice) => (
              <li key={paso}>
                <span aria-hidden="true">{String(indice + 1).padStart(2, '0')}</span>
                {paso}
              </li>
            ))}
          </ol>
        </section>

        <section className="auth__panel">
          <p className="auth__etiqueta">{etiqueta}</p>
          <h1 className="auth__titulo">{titulo}</h1>
          {subtitulo && <p className="auth__subtitulo">{subtitulo}</p>}
          {children}
        </section>
      </div>

      <div className="auth__cinta" aria-hidden="true"></div>
    </main>
  )
}

export default AuthLayout
