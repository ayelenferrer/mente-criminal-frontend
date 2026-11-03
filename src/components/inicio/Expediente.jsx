import { useEffect, useState } from 'react'

const FICHA = [
  { campo: 'Lugar', valor: 'Muelle 4, puerto sur' },
  { campo: 'Hallazgo', valor: '21:47', marcado: true },
  { campo: 'Testigo', valor: 'Ramiro Ibáñez', censurado: true },
  { campo: 'Sospechosos', valor: '3' },
]

const Expediente = () => {
  const [segundos, setSegundos] = useState(12)

  // El reloj de la cámara avanza solo para dar sensación de grabación en vivo
  useEffect(() => {
    const intervalo = setInterval(() => setSegundos((s) => (s + 1) % 60), 1000)
    return () => clearInterval(intervalo)
  }, [])

  return (
    <div className="expediente" aria-hidden="true">
      <div className="expediente__carpeta"></div>
      <div className="expediente__hoja"></div>

      <article className="expediente__frente">
        <header className="expediente__cabecera">
          <div>
            <span className="expediente__rotulo">Expediente</span>
            <strong className="expediente__numero">MC-0147</strong>
          </div>
          <span className="expediente__clasificado">Confidencial</span>
        </header>

        <figure className="expediente__prueba">
          <span className="expediente__cinta-adhesiva"></span>
          <span className="expediente__cinta-adhesiva expediente__cinta-adhesiva--der"></span>

          <div className="expediente__foto">
            <span className="expediente__puerta"></span>
            <span className="expediente__figura"></span>
            <span className="expediente__rec">Rec</span>
            <span className="expediente__reloj">
              CAM 03 · 21:47:{String(segundos).padStart(2, '0')}
            </span>
          </div>

          <figcaption>Fig. 7: acceso norte del depósito</figcaption>
        </figure>

        <dl className="expediente__ficha">
          {FICHA.map((item) => (
            <div key={item.campo}>
              <dt>{item.campo}</dt>
              <dd className={item.marcado ? 'expediente__marcado' : undefined}>
                {item.censurado ? (
                  <span className="expediente__censura">{item.valor}</span>
                ) : (
                  item.valor
                )}
              </dd>
            </div>
          ))}
        </dl>

        <p className="expediente__nota">¿Quién apagó las luces?</p>
        <p className="expediente__sello">Caso abierto</p>
      </article>
    </div>
  )
}

export default Expediente
