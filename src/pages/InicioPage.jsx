import { Link } from 'react-router'

const HomePage = () => {
    return (
        <main className="inicio">
            <section className="inicio__texto">
                <h1>Mente Criminal</h1>
                <p className="inicio__lema">Investigá el caso. Encontrá al culpable.</p>
                <p>
                    Analizá las pruebas, interrogá a los sospechosos
                    y descubrí la verdad detrás de cada investigación.
                </p>

                <nav className="inicio__acciones">
                    <Link to="/login" className="btn">Entrar</Link>
                    <Link to="/registro" className="btn btn--secundario">Crear cuenta</Link>
                </nav>
            </section>

            <aside className="expediente" aria-hidden="true">
                <span className="sello">Caso abierto</span>
                <dl>
                    <dt>Lugar</dt>
                    <dd>Camerino del teatro</dd>
                    <dt>Sospechosos</dt>
                    <dd>3</dd>
                    <dt>Evidencias</dt>
                    <dd>5</dd>
                    <dt>Culpable</dt>
                    <dd><span className="tachado"></span></dd>
                </dl>
            </aside>
        </main>
    )
}

export default HomePage