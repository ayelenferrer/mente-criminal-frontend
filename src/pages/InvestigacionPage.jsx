import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import api from '../api/api.js'
import { ETIQUETAS_DIFICULTAD, MAX_PISTAS } from '../utils/constantes.js'
import { useDispatch } from 'react-redux'
import { reemplazarInvestigacion } from '../features/investigacionesSlice.js'
import { useForm } from 'react-hook-form'
import { joiResolver } from '@hookform/resolvers/joi'
import { esquemaHipotesis, esquemaVeredicto } from '../validators/investigaciones.validators.js'

// resultadoIA se guarda como texto JSON: lo convertimos de vuelta a objeto
const leerFeedback = (analisis) => {
    try {
        return JSON.parse(analisis.resultadoIA)
    } catch {
        return null
    }
}

const InvestigacionPage = () => {
    const { id } = useParams()

    const [investigacion, setInvestigacion] = useState(null)
    const [caso, setCaso] = useState(null)
    const [cargando, setCargando] = useState(true)
    const [errorCarga, setErrorCarga] = useState('')

    const dispatch = useDispatch()
    const [pidiendoPista, setPidiendoPista] = useState(false)
    const [errorPista, setErrorPista] = useState('')

    const [errorHipotesis, setErrorHipotesis] = useState('')

    const {
        register,
        handleSubmit,
        formState: { errors, isValid, isSubmitting },
    } = useForm({
        resolver: joiResolver(esquemaHipotesis),
        mode: 'onChange',
        defaultValues: { hipotesis: '' },
    })

    const analizarHipotesis = async (datos) => {
        setErrorHipotesis('')

        try {
            const respuesta = await api.post(`/investigaciones/${id}/hipotesis`, datos)
            const actualizada = {
                ...investigacion,
                analisisHipotesis: respuesta.data.analisisHipotesis,
            }
            setInvestigacion(actualizada)
            dispatch(reemplazarInvestigacion(actualizada))
        } catch (error) {
            setErrorHipotesis(
                error.response?.data?.message || 'No se pudo analizar la hipótesis.',
            )
        }
    }

    const [errorVeredicto, setErrorVeredicto] = useState('')
    const [solucion, setSolucion] = useState(null)

    // Segundo formulario de la página: renombramos lo que devuelve para no pisar al de la hipótesis
    const {
        register: registrarVeredicto,
        handleSubmit: enviarVeredicto,
        formState: {
            errors: erroresVeredicto,
            isValid: veredictoValido,
            isSubmitting: presentando,
        },
    } = useForm({
        resolver: joiResolver(esquemaVeredicto),
        mode: 'onChange',
        defaultValues: {
            sospechosoElegido: '',
            evidenciasMarcadas: [],
            justificacion: '',
        },
    })

    const presentarVeredicto = async (datos) => {
        setErrorVeredicto('')

        try {
            const respuesta = await api.post(`/investigaciones/${id}/veredicto`, datos)
            setInvestigacion(respuesta.data.investigacion)
            dispatch(reemplazarInvestigacion(respuesta.data.investigacion))
            setSolucion(respuesta.data.solucion)
        } catch (error) {
            setErrorVeredicto(
                error.response?.data?.message || 'No se pudo presentar el veredicto.',
            )
        }
    }

    const pedirPista = async () => {
        setErrorPista('')
        setPidiendoPista(true)

        try {
            const respuesta = await api.post(`/investigaciones/${id}/pistas`)
            const actualizada = {
                ...investigacion,
                pistasUsadas: respuesta.data.pistasUsadas,
            }
            setInvestigacion(actualizada)
            dispatch(reemplazarInvestigacion(actualizada))
        } catch (error) {
            setErrorPista(error.response?.data?.message || 'No se pudo pedir la pista.')
        } finally {
            setPidiendoPista(false)
        }
    }

    // Primero la investigación (trae el id del caso) y después el caso
    useEffect(() => {
        let vigente = true

        const cargar = async () => {
            try {
                const resInvestigacion = await api.get(`/investigaciones/${id}`)
                const inv = resInvestigacion.data.investigacion
                const resCaso = await api.get(`/casos/${inv.caso}`)

                if (vigente) {
                    setInvestigacion(inv)
                    setCaso(resCaso.data.caso)
                    setSolucion(resInvestigacion.data.solucion)
                }
            } catch (error) {
                if (vigente) {
                    setErrorCarga(
                        error.response?.data?.message || 'No se pudo cargar la investigación.',
                    )
                }
            } finally {
                if (vigente) setCargando(false)
            }
        }

        cargar()

        return () => {
            vigente = false
        }
    }, [id])

    if (cargando) return <p className="panel__estado">Abriendo el expediente...</p>

    if (errorCarga) {
        return (
            <>
                <p className="auth__error" role="alert">
                    {errorCarga}
                </p>
                <Link to="/dashboard/investigaciones">← Volver a mis investigaciones</Link>
            </>
        )
    }

    const pistasUsadas = investigacion.pistasUsadas
    const enCurso = investigacion.estado === 'en_curso'
    const puedePedirPista = enCurso && pistasUsadas.length < MAX_PISTAS

    const analisis = investigacion.analisisHipotesis
    const feedback = analisis.yaAnalizado ? leerFeedback(analisis) : null
    const coherencia = feedback
        ? Math.min(Math.max(Number(feedback.coherencia) || 0, 0), 100)
        : 0

    const elegido = caso.sospechosos.find(
        (sospechoso) => sospechoso._id === investigacion.veredicto.sospechosoElegido,
    )

    return (
        <>
            <header className="panel__encabezado">
                <p className="inicio__eyebrow">
                    Exp. {investigacion._id.slice(-6).toUpperCase()}
                </p>
                <h1 className="panel__titulo">{`Investigación: ${caso.titulo}`}</h1>
                <p className="panel__bajada">
                    {caso.ubicacion}
                </p>
                <p className="panel__bajada">
                    Dificultad: {ETIQUETAS_DIFICULTAD[caso.dificultad]}
                </p>
            </header>

            {caso.imagen && (
                <div
                    className="inv__imagen"
                    style={{ backgroundImage: `url(${caso.imagen})` }}
                    role="img"
                    aria-label={caso.titulo}
                />
            )}

            <section className="inv__bloque">
                <h2 className="inv__subtitulo">El caso</h2>
                <p className="inv__texto">{caso.introduccion}</p>
            </section>

            <section className="inv__bloque">
                <h2 className="inv__subtitulo">Sospechosos</h2>
                <ul className="inv__grilla">
                    {caso.sospechosos.map((sospechoso) => (
                        <li key={sospechoso._id} className="inv__tarjeta">
                            <h3>{sospechoso.nombre}</h3>
                            <p>{sospechoso.descripcion}</p>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="inv__bloque">
                <h2 className="inv__subtitulo">Evidencias</h2>
                <ul className="inv__grilla">
                    {caso.evidencias.map((evidencia) => (
                        <li key={evidencia._id} className="inv__tarjeta">
                            <p className="inv__tipo">{evidencia.tipo}</p>
                            <h3>{evidencia.descripcion}</h3>
                            <p>{evidencia.contenido}</p>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="inv__bloque">
                <h2 className="inv__subtitulo">
                    Pistas ({pistasUsadas.length} / {MAX_PISTAS})
                </h2>

                {pistasUsadas.length === 0 ? (
                    <p className="inv__texto inv__texto--apagado">
                        Todavía no pediste ninguna pista.
                    </p>
                ) : (
                    <ol className="inv__pistas">
                        {pistasUsadas.map((pista, indice) => (
                            <li key={indice}>{pista}</li>
                        ))}
                    </ol>
                )}

                {enCurso && (
                    <button
                        type="button"
                        className="btn"
                        onClick={pedirPista}
                        disabled={!puedePedirPista || pidiendoPista}
                    >
                        {pidiendoPista ? 'Buscando...' : 'Pedir pista (-10 puntos)'}
                    </button>
                )}

                {errorPista && (
                    <p className="auth__error" role="alert">
                        {errorPista}
                    </p>
                )}
            </section>

            <section className="inv__bloque">
                <h2 className="inv__subtitulo">Hipótesis con IA</h2>

                {investigacion.analisisHipotesis.yaAnalizado ? (
                    <div className="inv__analisis">
                        <p className="inv__hipotesis">“{analisis.hipotesis}”</p>

                        {feedback ? (
                            <>
                                <p className="inv__rotulo">Coherencia con las evidencias</p>
                                <div className="inv__medidor">
                                    <div className="inv__medidor-barra">
                                        <div
                                            className="inv__medidor-relleno"
                                            style={{ width: `${coherencia}%` }}
                                        ></div>
                                    </div>
                                    <strong>{coherencia}%</strong>
                                </div>

                                <p className="inv__texto">{feedback.comentario}</p>

                                {feedback.evidenciasARevisar?.length > 0 && (
                                    <>
                                        <p className="inv__rotulo">Conviene revisar de nuevo</p>
                                        <ul className="inv__revisar">
                                            {feedback.evidenciasARevisar.map((item) => (
                                                <li key={item}>{item}</li>
                                            ))}
                                        </ul>
                                    </>
                                )}
                            </>
                        ) : (
                            <p className="inv__texto inv__texto--apagado">
                                No se pudo leer el análisis de la IA.
                            </p>
                        )}
                    </div>
                ) : enCurso ? (
                    <form
                        className="panel__form"
                        onSubmit={handleSubmit(analizarHipotesis)}
                        noValidate
                    >
                        <p className="inv__texto inv__texto--apagado">
                            Contá qué creés que pasó. La IA te dice qué tan bien la respaldan las
                            evidencias, sin revelar al culpable. Solo podés usarla una vez.
                        </p>

                        <div className="panel__campo">
                            <label htmlFor="hipotesis">Tu hipótesis</label>
                            <textarea id="hipotesis" rows="4" {...register('hipotesis')} />
                            {errors.hipotesis && (
                                <p className="auth__campo-error">{errors.hipotesis.message}</p>
                            )}
                        </div>

                        <button type="submit" className="btn" disabled={!isValid || isSubmitting}>
                            {isSubmitting ? 'Analizando...' : 'Analizar hipótesis'}
                        </button>

                        {errorHipotesis && (
                            <p className="auth__error" role="alert">
                                {errorHipotesis}
                            </p>
                        )}
                    </form>
                ) : (
                    <p className="inv__texto inv__texto--apagado">
                        No usaste el análisis de hipótesis en esta investigación.
                    </p>
                )}
            </section>

            <section className="inv__bloque">
                <h2 className="inv__subtitulo">Veredicto</h2>

                {enCurso ? (
                    <form
                        className="panel__form"
                        onSubmit={enviarVeredicto(presentarVeredicto)}
                        noValidate
                    >
                        <p className="inv__texto inv__texto--apagado">
                            Solo podés acusar una vez. Elegí con cuidado.
                        </p>

                        <fieldset className="inv__grupo">
                            <legend className="inv__rotulo">¿Quién es el culpable?</legend>
                            {caso.sospechosos.map((sospechoso) => (
                                <label key={sospechoso._id} className="inv__opcion">
                                    <input
                                        type="radio"
                                        value={sospechoso._id}
                                        {...registrarVeredicto('sospechosoElegido')}
                                    />
                                    <span>{sospechoso.nombre}</span>
                                </label>
                            ))}
                            {erroresVeredicto.sospechosoElegido && (
                                <p className="auth__campo-error">
                                    {erroresVeredicto.sospechosoElegido.message}
                                </p>
                            )}
                        </fieldset>

                        <fieldset className="inv__grupo">
                            <legend className="inv__rotulo">Evidencias que lo demuestran</legend>
                            {caso.evidencias.map((evidencia) => (
                                <label key={evidencia._id} className="inv__opcion">
                                    <input
                                        type="checkbox"
                                        value={evidencia._id}
                                        {...registrarVeredicto('evidenciasMarcadas')}
                                    />
                                    <span>
                                        {evidencia.tipo}: {evidencia.descripcion}
                                    </span>
                                </label>
                            ))}
                            {erroresVeredicto.evidenciasMarcadas && (
                                <p className="auth__campo-error">
                                    {erroresVeredicto.evidenciasMarcadas.message}
                                </p>
                            )}
                        </fieldset>

                        <div className="panel__campo">
                            <label htmlFor="justificacion">Justificá tu decisión</label>
                            <textarea
                                id="justificacion"
                                rows="4"
                                {...registrarVeredicto('justificacion')}
                            />
                            {erroresVeredicto.justificacion && (
                                <p className="auth__campo-error">
                                    {erroresVeredicto.justificacion.message}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="btn"
                            disabled={!veredictoValido || presentando}
                        >
                            {presentando ? 'Presentando...' : 'Presentar veredicto'}
                        </button>

                        {errorVeredicto && (
                            <p className="auth__error" role="alert">
                                {errorVeredicto}
                            </p>
                        )}
                    </form>
                ) : (
                    <div className={`inv__resultado inv__resultado--${investigacion.estado}`}>
                        <p className="inv__rotulo">Resultado</p>
                        <h3 className="inv__resultado-titulo">
                            {investigacion.estado === 'resuelto_correcto'
                                ? '¡Caso resuelto!'
                                : 'Acusación incorrecta'}
                        </h3>
                        <p className="inv__puntaje">{investigacion.puntaje} puntos</p>

                        <p className="inv__rotulo">Tu acusación</p>
                        <p className="inv__texto">
                            <strong>{elegido?.nombre ?? 'Sospechoso no disponible'}</strong>
                        </p>
                        <p className="inv__hipotesis">“{investigacion.veredicto.justificacion}”</p>

                        {solucion && (
                            <>
                                <p className="inv__rotulo">Cómo se resolvió</p>
                                <p className="inv__texto">
                                    <strong>Móvil:</strong> {solucion.motivo}
                                </p>
                                <p className="inv__texto">{solucion.explicacionFinal}</p>
                            </>
                        )}
                    </div>
                )}
            </section>
        </>
    )
}

export default InvestigacionPage