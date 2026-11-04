import GenerarCasoIA from '../components/admin/GenerarCasoIA.jsx'

const PASOS = [
  'Elegí la categoría y la dificultad. Si querés, sumá un tema.',
  'La IA escribe el caso completo: historia, sospechosos, evidencias, pistas y solución.',
  'Revisalo, sumá la imagen y las fotos de los sospechosos, y publicalo.',
]

const NuevoCasoPage = () => {
  return (
    <>
      <header className="panel__encabezado">
        <p className="inicio__eyebrow">Administración</p>
        <h1 className="panel__titulo">Nuevo caso</h1>
        <p className="panel__bajada">
          La IA arma el caso y lo guarda como borrador. Nada se publica sin tu revisión.
        </p>
      </header>

      <div className="nuevo">
        <ol className="auth__pasos nuevo__pasos">
          {PASOS.map((paso, indice) => (
            <li key={paso}>
              <span aria-hidden="true">{String(indice + 1).padStart(2, '0')}</span>
              {paso}
            </li>
          ))}
        </ol>

        <GenerarCasoIA />
      </div>
    </>
  )
}

export default NuevoCasoPage
