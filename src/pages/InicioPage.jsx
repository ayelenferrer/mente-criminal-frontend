import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useSelector } from 'react-redux'
import Expediente from '../components/inicio/Expediente.jsx'

const ENLACES = [{ href: '#como-se-juega', texto: 'Cómo se juega' }]

const DATOS = [
  { valor: '3', texto: 'niveles de dificultad' },
  { valor: '3', texto: 'pistas por caso' },
  { valor: '−10', texto: 'puntos por cada pista' },
  { valor: '1', texto: 'sola acusación' },
]

const PASOS = [
  {
    numero: '01',
    titulo: 'Elegí un caso',
    texto:
      'Cada caso trae una introducción, sospechosos y evidencias. Elegí uno según su dificultad: fácil, medio o difícil.',
  },
  {
    numero: '02',
    titulo: 'Investigá',
    texto:
      'Pedí hasta 3 pistas, pero cada una te resta 10 puntos. También podés analizar una hipótesis con ayuda de la IA, una vez por caso.',
  },
  {
    numero: '03',
    titulo: 'Acusá al culpable',
    texto:
      'Elegí al sospechoso, marcá las evidencias que lo demuestran y justificá tu decisión. Solo podés acusar una vez.',
  },
]

// Muestra con una transición los elementos marcados con data-revelar cuando entran en pantalla
const useRevelar = () => {
  useEffect(() => {
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            entrada.target.classList.add('is-visible')
            observador.unobserve(entrada.target)
          }
        })
      },
      { threshold: 0.15 }
    )

    document.querySelectorAll('[data-revelar]').forEach((el) => observador.observe(el))

    return () => observador.disconnect()
  }, [])
}

const HomePage = () => {
  const token = useSelector((state) => state.auth.token)
  const [scrolleado, setScrolleado] = useState(false)

  useRevelar()

  useEffect(() => {
    const alScrollear = () => setScrolleado(window.scrollY > 8)
    alScrollear()
    window.addEventListener('scroll', alScrollear, { passive: true })
    return () => window.removeEventListener('scroll', alScrollear)
  }, [])

  return (
    <main className="inicio">
      <header className={`inicio__barra${scrolleado ? ' inicio__barra--fija' : ''}`}>
        <div className="inicio__contenedor inicio__barra-interior">
          <Link to="/" className="auth__logo">
            Mente <span>Criminal</span>
          </Link>

          <nav className="inicio__nav" aria-label="Principal">
            <ul className="inicio__nav-enlaces">
              {ENLACES.map((enlace) => (
                <li key={enlace.href}>
                  <a href={enlace.href} className="inicio__enlace">
                    {enlace.texto}
                  </a>
                </li>
              ))}
            </ul>

            {token ? (
              <Link to="/dashboard" className="btn inicio__btn-chico">
                Mis investigaciones
              </Link>
            ) : (
              <>
                <Link to="/login" className="inicio__enlace">
                  Iniciar sesión
                </Link>
                <Link to="/registro" className="btn inicio__btn-chico inicio__solo-escritorio">
                  Crear cuenta
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <section className="inicio__contenedor inicio__hero">
        <div className="inicio__hero-texto">
          <p className="inicio__eyebrow">Juego de investigación criminal</p>

          <h1 className="inicio__titulo">
            Cada pista
            <span>cuenta una verdad.</span>
          </h1>

          <p className="inicio__bajada">
            Analizá las evidencias, descartá sospechosos y poné a prueba tu
            hipótesis con ayuda de la IA. Pero ojo: tenés una sola oportunidad
            para acusar.
          </p>

          <div className="inicio__cta">
            {token ? (
              <Link to="/dashboard" className="btn">
                Ir a mis investigaciones
              </Link>
            ) : (
              <Link to="/registro" className="btn">
                Empezar a investigar
              </Link>
            )}
            <a href="#como-se-juega" className="inicio__enlace-flecha">
              Ver cómo se juega <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <Expediente />
      </section>

      <section className="inicio__datos" aria-label="El juego en números">
        <div className="inicio__contenedor">
          <ul className="inicio__datos-lista">
            {DATOS.map((dato) => (
              <li key={dato.texto}>
                <strong>{dato.valor}</strong>
                <span>{dato.texto}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="inicio__contenedor inicio__seccion" id="como-se-juega">
        <header className="inicio__cabecera" data-revelar>
          <p className="inicio__eyebrow">Cómo se juega</p>
          <h2 className="inicio__h2">Tres pasos para cerrar el caso</h2>
          <p className="inicio__intro">
            Cada investigación es distinta, pero el método es siempre el mismo.
          </p>
        </header>

        <ol className="inicio__pasos">
          {PASOS.map((paso) => (
            <li key={paso.numero} className="inicio__paso" data-revelar>
              <span className="inicio__paso-numero" aria-hidden="true">
                {paso.numero}
              </span>
              <h3>{paso.titulo}</h3>
              <p>{paso.texto}</p>
            </li>
          ))}
        </ol>
      </section>
            <footer className="inicio__pie">
        <div className="inicio__cinta" aria-hidden="true"></div>

        <div className="inicio__contenedor">
          <div className="inicio__pie-grid">
            <div>
              <Link to="/" className="auth__logo">
                Mente <span>Criminal</span>
              </Link>
              <p className="inicio__pie-lema">
                Un juego de investigación donde cada decisión cuenta. Leé las
                pruebas, desconfiá de todos y acusá una sola vez.
              </p>
            </div>

            <nav aria-label="El juego">
              <h2 className="inicio__pie-titulo">El juego</h2>
              <ul className="inicio__pie-enlaces">
                {ENLACES.map((enlace) => (
                  <li key={enlace.href}>
                    <a href={enlace.href}>{enlace.texto}</a>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Tu cuenta">
              <h2 className="inicio__pie-titulo">Tu cuenta</h2>
              <ul className="inicio__pie-enlaces">
                {token ? (
                  <li>
                    <Link to="/dashboard">Mis investigaciones</Link>
                  </li>
                ) : (
                  <>
                    <li>
                      <Link to="/login">Iniciar sesión</Link>
                    </li>
                    <li>
                      <Link to="/registro">Crear cuenta</Link>
                    </li>
                  </>
                )}
              </ul>
            </nav>
          </div>

          <div className="inicio__pie-legal">
            <span>© {new Date().getFullYear()} Mente Criminal</span>
            <span>Todos los casos, personajes y lugares son ficticios.</span>
          </div>
        </div>
      </footer>

    </main>
  )
}

export default HomePage
