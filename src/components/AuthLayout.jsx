import { Link } from 'react-router'
import './AuthLayout.css'

const AuthLayout = ({ etiqueta, titulo, subtitulo, children }) => {
  return (
    <main className="auth">
      <div className="auth__fondo" aria-hidden="true">
        <svg className="auth__huella" viewBox="0 0 200 240">
          {Array.from({ length: 14 }, (_, i) => (
            <ellipse
              key={i}
              cx="100"
              cy="120"
              rx={10 + i * 6.5}
              ry={14 + i * 7.5}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray={`${40 + (i % 4) * 18} ${6 + (i % 3) * 5}`}
              strokeDashoffset={i * 13}
            />
          ))}
        </svg>
        <div className="auth__escaner"></div>
      </div>

      <section className="auth__marca">
        <Link to="/" className="auth__logo">
          Mente <span>Criminal</span>
        </Link>

        <p className="auth__sistema">
          Sistema de investigación · Acceso restringido
        </p>

        <p className="auth__lema">
          Investigá el caso.
          <br />
          Encontrá al culpable.
        </p>

        <ol className="auth__pasos">
          <li>Revisá la escena y las pruebas</li>
          <li>Interrogá a los sospechosos</li>
          <li>Acusá al culpable y mirá si acertaste</li>
        </ol>
      </section>

      <section className="auth__panel">
        <p className="auth__etiqueta">{etiqueta}</p>
        <h1 className="auth__titulo">{titulo}</h1>
        {subtitulo && <p className="auth__subtitulo">{subtitulo}</p>}
        {children}
      </section>

      <div className="auth__cinta" aria-hidden="true"></div>
    </main>
  )
}

export default AuthLayout