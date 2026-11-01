const Paginacion = ({ pagina, totalPaginas, onCambiar }) => {
  if (totalPaginas <= 1) return null

  const paginas = Array.from({ length: totalPaginas }, (_, i) => i + 1)

  return (
    <nav className="panel__paginacion" aria-label="Paginación">
      <button
        type="button"
        className="panel__pagina"
        onClick={() => onCambiar(pagina - 1)}
        disabled={pagina === 1}
        aria-label="Página anterior"
      >
        ←
      </button>

      {paginas.map((numero) => (
        <button
          key={numero}
          type="button"
          className="panel__pagina"
          aria-current={numero === pagina ? 'page' : undefined}
          onClick={() => onCambiar(numero)}
        >
          {numero}
        </button>
      ))}

      <button
        type="button"
        className="panel__pagina"
        onClick={() => onCambiar(pagina + 1)}
        disabled={pagina === totalPaginas}
        aria-label="Página siguiente"
      >
        →
      </button>
    </nav>
  )
}

export default Paginacion
