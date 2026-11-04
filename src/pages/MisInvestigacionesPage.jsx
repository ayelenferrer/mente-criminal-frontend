import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import api from '../api/api.js'
import FiltroEstados from '../components/dashboard/FiltroEstados.jsx'
import TarjetaInvestigacion from '../components/dashboard/TarjetaInvestigacion.jsx'
import Paginacion from '../components/dashboard/Paginacion.jsx'
import Cargando from '../components/dashboard/Cargando.jsx'

const POR_PAGINA = 3

const MisInvestigacionesPage = () => {
  const [estado, setEstado] = useState('')
  const [pagina, setPagina] = useState(1)
  const [recarga, setRecarga] = useState(0)
  const [resultado, setResultado] = useState({
    investigaciones: [],
    total: 0,
    totalPages: 0,
  })
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState('')

  // La API se encarga del filtro y la paginación: solo pedimos la página visible
  useEffect(() => {
    let vigente = true

    const cargarPagina = async () => {
      try {
        const respuesta = await api.get('/investigaciones', {
          params: { page: pagina, limit: POR_PAGINA, ...(estado && { estado }) },
        })
        if (vigente) {
          setResultado(respuesta.data)
          setErrorCarga('')
        }
      } catch (error) {
        if (vigente) {
          setErrorCarga(
            error.response?.data?.message ||
              'No se pudieron cargar tus investigaciones.',
          )
        }
      } finally {
        if (vigente) setCargando(false)
      }
    }

    cargarPagina()

    // Si cambian el filtro o la página antes de que llegue la respuesta, la descartamos
    return () => {
      vigente = false
    }
  }, [estado, pagina, recarga])

  const cambiarEstado = (nuevoEstado) => {
    setEstado(nuevoEstado)
    setPagina(1)
    setCargando(true)
  }

  const cambiarPagina = (nuevaPagina) => {
    setPagina(nuevaPagina)
    setCargando(true)
  }

  const alEditar = (editada) => {
    setResultado((anterior) => ({
      ...anterior,
      investigaciones: anterior.investigaciones.map((i) =>
        i._id === editada._id ? editada : i,
      ),
    }))
  }

  // Si se eliminó la única ficha de la página, volvemos a la anterior
  const alEliminar = () => {
    if (resultado.investigaciones.length === 1 && pagina > 1) {
      setPagina(pagina - 1)
    } else {
      setRecarga((n) => n + 1)
    }
  }

  // Primera carga: todavía no hay ninguna ficha para mostrar
  const cargaInicial = cargando && resultado.investigaciones.length === 0
  const sinResultados = !cargando && !errorCarga && resultado.investigaciones.length === 0

  return (
    <>
      <header className="panel__encabezado admin__encabezado">
        <div>
          <p className="inicio__eyebrow">Archivo</p>
          <h1 className="panel__titulo">Mis investigaciones</h1>
          {!cargaInicial && (
            <p className="panel__bajada">
              {resultado.total} {resultado.total === 1 ? 'expediente' : 'expedientes'}
              {estado ? ' con este estado.' : ' en total.'}
            </p>
          )}
        </div>
        <Link to="/dashboard/casos" className="btn">
          Nueva investigación
        </Link>
      </header>

      <FiltroEstados estado={estado} onCambiar={cambiarEstado} />

      {errorCarga && (
        <p className="auth__error" role="alert">
          {errorCarga}
        </p>
      )}

      {cargaInicial && <Cargando texto="Buscando tus expedientes…" forma="fichas" />}

      {sinResultados &&
        (estado ? (
          <p className="panel__vacio">No hay investigaciones con este estado.</p>
        ) : (
          <div className="panel__vacio admin__vacio">
            <p>Todavía no abriste ningún expediente.</p>
            <Link to="/dashboard/casos" className="btn">
              Elegir un caso
            </Link>
          </div>
        ))}

      <ul
        className={`panel__fichas${cargando ? ' panel__fichas--cargando' : ''}`}
        aria-busy={cargando}
      >
        {resultado.investigaciones.map((investigacion) => (
          <TarjetaInvestigacion
            key={investigacion._id}
            investigacion={investigacion}
            onEditada={alEditar}
            onEliminada={alEliminar}
          />
        ))}
      </ul>

      <Paginacion
        pagina={pagina}
        totalPaginas={resultado.totalPages}
        onCambiar={cambiarPagina}
      />
    </>
  )
}

export default MisInvestigacionesPage
