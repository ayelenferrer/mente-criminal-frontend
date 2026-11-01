const TarjetaMetrica = ({ valor, texto }) => {
  return (
    <li className="panel__metrica">
      <strong>{valor}</strong>
      <span>{texto}</span>
    </li>
  )
}

export default TarjetaMetrica
