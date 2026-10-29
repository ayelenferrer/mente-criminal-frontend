import { Link } from 'react-router'

const NotFoundPage = () => {
    return (
        <main className="not-found">
            <section className="not-found__contenido">
                <div className="not-found__icono" aria-hidden="true">
                    <svg
                        width="36"
                        height="36"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <circle cx="11" cy="11" r="7" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                </div>

                <p className="not-found__codigo">Error 404</p>
                <h1>Página no encontrada</h1>
                <p>La ruta no existe dentro de Mente Criminal.</p>

                <Link to="/" className="btn">Volver al inicio</Link>
            </section>
        </main>
    )
}

export default NotFoundPage