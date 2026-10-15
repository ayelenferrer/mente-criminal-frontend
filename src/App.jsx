const App = () => {
  return (
    <main className="pagina">
      <h1>Mente Criminal</h1>
      <p>Investigá el caso. Encontrá al culpable.</p>

      <button className="btn">Entrar</button>
      <button className="btn" disabled>Deshabilitado</button>

      <div className="papel" style={{ marginTop: '2rem' }}>
        <h2>Informe policial</h2>
        <p>Víctima: Rodrigo Ibarra, 58 años.</p>
        <span className="sello">Confidencial</span>
      </div>
    </main>
  )
}

export default App