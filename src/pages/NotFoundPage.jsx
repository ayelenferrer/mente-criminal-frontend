import { Link } from 'react-router'

const NotFoundPage = () => {
  return (
    <main className="inicio">
      <header className="inicio__barra">
        <div className="inicio__contenedor inicio__barra-interior">
          <Link to="/" className="auth__logo">
            Mente <span>Criminal</span>
          </Link>
        </div>
      </header>

      <section className="inicio__contenedor no-encontrada">
        <div>
          <p className="inicio__eyebrow">Error 404</p>

          <h1 className="inicio__titulo">
            Página
            <span>no encontrada.</span>
          </h1>

          <p className="inicio__bajada">
            La ruta que buscás no existe dentro de Mente Criminal.
          </p>

          <Link to="/" className="btn">
            Volver al inicio
          </Link>
        </div>
      </section>

      <div className="auth__cinta" aria-hidden="true"></div>
    </main>
  )
}

export default NotFoundPage