import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { joiResolver } from "@hookform/resolvers/joi";
import api from "../api/api.js";
import { reemplazarCaso } from "../features/casosSlice.js";
import { esquemaEditarCaso } from "../validators/casos.validators.js";
import { ETIQUETAS_DIFICULTAD, ETIQUETAS_ESTADO_CASO, MAX_PISTAS } from "../utils/constantes.js";
import ImagenCaso from "../components/admin/ImagenCaso.jsx";
import SubirImagen from "../components/admin/SubirImagen.jsx";
import Cargando from "../components/dashboard/Cargando.jsx";

const ID_FORMULARIO = "formulario-caso";

// La API guarda las pistas como textos; el formulario las maneja como { texto }.
// Los _id de sospechosos y evidencias viajan para que la API los conserve
// y el culpable se elige una sola vez, por su posición en la lista
const camposEditables = (caso) => {
  const indiceCulpable = (caso.sospechosos || []).findIndex(
    (s) => s.esCulpable,
  );

  return {
    titulo: caso.titulo,
    categoria: caso.categoria,
    ubicacion: caso.ubicacion,
    dificultad: caso.dificultad,
    introduccion: caso.introduccion,
    pistas: (caso.pistas || []).map((texto) => ({ texto })),
    solucion: {
      motivo: caso.solucion?.motivo || "",
      explicacionFinal: caso.solucion?.explicacionFinal || "",
    },
    evidencias: (caso.evidencias || []).map(
      ({ _id, tipo, descripcion, contenido }) => ({
        _id,
        tipo,
        descripcion,
        contenido,
      }),
    ),
    sospechosos: (caso.sospechosos || []).map(
      ({ _id, nombre, descripcion, imagen }) => ({
        _id,
        nombre,
        descripcion,
        imagen: imagen ?? null,
      }),
    ),
    culpable: indiceCulpable >= 0 ? String(indiceCulpable) : "",
  };
};

// Qué significa cada estado para el admin
const TEXTOS_ESTADO = {
  borrador: "Los jugadores todavía no lo ven. Revisalo, sumá las fotos y publicalo.",
  publicado: "Ya está disponible para los jugadores.",
  archivado:
    "No aparece para iniciar investigaciones nuevas. Quienes ya lo empezaron pueden terminarlo.",
};

// Lo que espera la API: pistas como textos y esCulpable en cada sospechoso
const cuerpoParaApi = ({ culpable, ...datos }) => ({
  ...datos,
  pistas: datos.pistas.map((pista) => pista.texto),
  sospechosos: datos.sospechosos.map((sospechoso, indice) => ({
    ...sospechoso,
    esCulpable: String(indice) === culpable,
  })),
});

const CasoAdminPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const categorias = useSelector((state) => state.categorias.items);
  const [caso, setCaso] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensajeExito, setMensajeExito] = useState("");
  const [publicando, setPublicando] = useState(false);
  const [archivando, setArchivando] = useState(false);

  // El aviso de éxito se va solo a los 4 segundos (lo que dura su animación en el CSS)
  useEffect(() => {
    if (!mensajeExito) return;

    const temporizador = setTimeout(() => setMensajeExito(""), 4000);
    return () => clearTimeout(temporizador);
  }, [mensajeExito]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { errors, isValid, isDirty, isSubmitting },
  } = useForm({
    resolver: joiResolver(esquemaEditarCaso),
    mode: "onChange",
  });

  const {
    fields: pistas,
    append: agregarPista,
    remove: quitarPista,
  } = useFieldArray({ control, name: "pistas" });

  const {
    fields: evidencias,
    append: agregarEvidencia,
    remove: quitarEvidencia,
  } = useFieldArray({ control, name: "evidencias" });

  const {
    fields: sospechosos,
    append: agregarSospechoso,
    remove: quitarSospechoso,
  } = useFieldArray({ control, name: "sospechosos" });

  // Nombres y fotos actualizados mientras se escribe (para el selector del culpable)
  const sospechososActuales = useWatch({ control, name: "sospechosos" }) || [];

  useEffect(() => {
    const cargarCaso = async () => {
      try {
        const respuesta = await api.get(`/casos/${id}`);
        setCaso(respuesta.data.caso);
        reset(camposEditables(respuesta.data.caso));
      } catch (err) {
        setError(err.response?.data?.message || "No se pudo cargar el caso.");
      } finally {
        setCargando(false);
      }
    };

    cargarCaso();
  }, [id, reset]);

  // Al quitar un sospechoso, el culpable elegido tiene que seguir apuntando al mismo
  const quitarSospechosoEn = (indice) => {
    const culpable = getValues("culpable");

    if (culpable !== "") {
      const actual = Number(culpable);
      if (actual === indice) {
        setValue("culpable", "", { shouldDirty: true, shouldValidate: true });
      } else if (actual > indice) {
        setValue("culpable", String(actual - 1), { shouldDirty: true });
      }
    }

    quitarSospechoso(indice);
  };

  const cambiarFoto = (indice, url) => {
    setValue(`sospechosos.${indice}.imagen`, url, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const actualizarCaso = (casoEditado) => {
    setCaso(casoEditado);
    dispatch(reemplazarCaso(casoEditado));
  };

  // Guarda el formulario en la API y lo deja "limpio" con lo que quedó guardado
  const guardarDatos = async (datos) => {
    const respuesta = await api.patch(`/casos/${id}`, cuerpoParaApi(datos));
    actualizarCaso(respuesta.data.casoEditado);
    reset(camposEditables(respuesta.data.casoEditado));
  };

  const onSubmit = async (datos) => {
    setError("");
    setMensajeExito("");

    try {
      await guardarDatos(datos);
      setMensajeExito("Cambios guardados.");
    } catch (err) {
      setError(
        err.response?.data?.message || "No se pudieron guardar los cambios.",
      );
    }
  };

  // Si llegan datos del formulario, primero se guardan y después se publica
  const guardarYPublicar = async (datos) => {
    setError("");
    setMensajeExito("");
    setPublicando(true);

    try {
      if (datos) await guardarDatos(datos);
      const respuesta = await api.patch(`/casos/${id}/publicar`);
      actualizarCaso(respuesta.data.casoPublicado);
      setMensajeExito("Caso publicado: ya lo ven los jugadores.");
    } catch (err) {
      setError(err.response?.data?.message || "No se pudo publicar el caso.");
    } finally {
      setPublicando(false);
    }
  };

  // Con cambios pendientes, handleSubmit los valida antes de guardar y publicar
  const publicar = () => {
    if (isDirty) {
      handleSubmit(guardarYPublicar)();
    } else {
      guardarYPublicar();
    }
  };

  // Archivar no toca los cambios sin guardar del formulario
  const archivar = async () => {
    setError("");
    setMensajeExito("");
    setArchivando(true);

    try {
      const respuesta = await api.patch(`/casos/${id}/archivar`);
      actualizarCaso(respuesta.data.casoArchivado);
      setMensajeExito("Caso archivado: ya no se pueden iniciar investigaciones nuevas.");
    } catch (err) {
      setError(err.response?.data?.message || "No se pudo archivar el caso.");
    } finally {
      setArchivando(false);
    }
  };


  if (cargando) return <Cargando texto="Abriendo el caso…" forma="tarjetas" />;

  if (!caso) {
    return (
      <>
        <p className="auth__error" role="alert">
          {error || "Caso no encontrado."}
        </p>
        <Link to="/dashboard/admin/casos" className="btn">
          Volver a los casos
        </Link>
      </>
    );
  }

  const esBorrador = caso.estado === "borrador";
  const esArchivado = caso.estado === "archivado";
  const ocupado = publicando || isSubmitting || archivando;

  // Publicar un borrador o desarchivar un archivado usan el mismo endpoint
  const verbo = esArchivado ? "Desarchivar" : "Publicar";
  const textoPublicar = publicando
    ? `${esArchivado ? "Desarchivando" : "Publicando"}...`
    : isDirty
      ? `Guardar y ${verbo.toLowerCase()}`
      : `${verbo} caso`;

  return (
    <>
      <header className="panel__encabezado">
        <Link to="/dashboard/admin/casos" className="admin__volver">
          ← Volver a los casos
        </Link>
        <h1 className="panel__titulo">{caso.titulo}</h1>
        <p className="panel__bajada">
          {caso.ubicacion} · {ETIQUETAS_DIFICULTAD[caso.dificultad]}
        </p>
      </header>

      <div className="admin__editor">
        <form
          id={ID_FORMULARIO}
          className="admin__formulario"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <fieldset className="admin__grupo">
            <legend>Datos del caso</legend>

            <div className="panel__campo">
              <label htmlFor="titulo">Título</label>
              <input id="titulo" type="text" {...register("titulo")} />
              {errors.titulo && (
                <p className="auth__campo-error">{errors.titulo.message}</p>
              )}
            </div>

            <div className="admin__campos-dobles">
              <div className="panel__campo">
                <label htmlFor="categoria">Categoría</label>
                <select id="categoria" {...register("categoria")}>
                  <option value="">Elegí una categoría</option>
                  {categorias.map((categoria) => (
                    <option key={categoria._id} value={categoria._id}>
                      {categoria.nombre}
                    </option>
                  ))}
                </select>
                {errors.categoria && (
                  <p className="auth__campo-error">
                    {errors.categoria.message}
                  </p>
                )}
              </div>

              <div className="panel__campo">
                <label htmlFor="dificultad">Dificultad</label>
                <select id="dificultad" {...register("dificultad")}>
                  <option value="facil">Fácil</option>
                  <option value="medio">Medio</option>
                  <option value="dificil">Difícil</option>
                </select>
                {errors.dificultad && (
                  <p className="auth__campo-error">
                    {errors.dificultad.message}
                  </p>
                )}
              </div>
            </div>

            <div className="panel__campo">
              <label htmlFor="ubicacion">Ubicación</label>
              <input id="ubicacion" type="text" {...register("ubicacion")} />
              {errors.ubicacion && (
                <p className="auth__campo-error">{errors.ubicacion.message}</p>
              )}
            </div>

            <div className="panel__campo">
              <label htmlFor="introduccion">Introducción</label>
              <textarea
                id="introduccion"
                rows={6}
                {...register("introduccion")}
              />
              {errors.introduccion && (
                <p className="auth__campo-error">
                  {errors.introduccion.message}
                </p>
              )}
            </div>
          </fieldset>

          <fieldset className="admin__grupo">
            <legend>Sospechosos ({sospechosos.length})</legend>

            {sospechosos.map((sospechoso, indice) => (
              <div key={sospechoso.id} className="admin__item">
                <div className="admin__item-cabecera">
                  <h3 className="admin__item-titulo">
                    Sospechoso {indice + 1}
                  </h3>
                  {sospechosos.length > 2 && (
                    <button
                      type="button"
                      className="ficha__btn-texto ficha__btn-texto--peligro"
                      onClick={() => quitarSospechosoEn(indice)}
                    >
                      Quitar
                    </button>
                  )}
                </div>

                <div className="admin__sospechoso">
                  <SubirImagen
                    imagenActual={sospechososActuales[indice]?.imagen}
                    carpeta="sospechosos"
                    etiqueta="Foto"
                    textoVacio="Sin foto"
                    forma="retrato"
                    onSubida={(url) => cambiarFoto(indice, url)}
                    onQuitar={() => cambiarFoto(indice, null)}
                  />

                  <div className="admin__sospechoso-datos">
                    <div className="panel__campo">
                      <label htmlFor={`sospechoso-nombre-${indice}`}>
                        Nombre
                      </label>
                      <input
                        id={`sospechoso-nombre-${indice}`}
                        type="text"
                        {...register(`sospechosos.${indice}.nombre`)}
                      />
                      {errors.sospechosos?.[indice]?.nombre && (
                        <p className="auth__campo-error">
                          {errors.sospechosos[indice].nombre.message}
                        </p>
                      )}
                    </div>

                    <div className="panel__campo">
                      <label htmlFor={`sospechoso-descripcion-${indice}`}>
                        Descripción
                      </label>
                      <textarea
                        id={`sospechoso-descripcion-${indice}`}
                        rows={3}
                        {...register(`sospechosos.${indice}.descripcion`)}
                      />
                      {errors.sospechosos?.[indice]?.descripcion && (
                        <p className="auth__campo-error">
                          {errors.sospechosos[indice].descripcion.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {errors.sospechosos?.message && (
              <p className="auth__campo-error">{errors.sospechosos.message}</p>
            )}

            <button
              type="button"
              className="admin__accion"
              onClick={() =>
                agregarSospechoso({ nombre: "", descripcion: "", imagen: null })
              }
            >
              Agregar sospechoso
            </button>
          </fieldset>

          <fieldset className="admin__grupo">
            <legend>¿Quién es el culpable?</legend>
            <p className="panel__texto">
              Solo puede haber uno. Es el que los jugadores tienen que
              descubrir.
            </p>

            <div className="inv__grupo">
              {sospechosos.map((sospechoso, indice) => (
                <label key={sospechoso.id} className="inv__opcion">
                  <input
                    type="radio"
                    value={String(indice)}
                    {...register("culpable")}
                  />
                  <span>
                    {sospechososActuales[indice]?.nombre ||
                      `Sospechoso ${indice + 1}`}
                  </span>
                </label>
              ))}
            </div>

            {errors.culpable && (
              <p className="auth__campo-error">{errors.culpable.message}</p>
            )}
          </fieldset>

          <fieldset className="admin__grupo">
            <legend>Evidencias ({evidencias.length})</legend>

            {evidencias.map((evidencia, indice) => (
              <div key={evidencia.id} className="admin__item">
                <div className="admin__item-cabecera">
                  <h3 className="admin__item-titulo">Evidencia {indice + 1}</h3>
                  {evidencias.length > 1 && (
                    <button
                      type="button"
                      className="ficha__btn-texto ficha__btn-texto--peligro"
                      onClick={() => quitarEvidencia(indice)}
                    >
                      Quitar
                    </button>
                  )}
                </div>

                <div className="panel__campo">
                  <label htmlFor={`evidencia-tipo-${indice}`}>Tipo</label>
                  <input
                    id={`evidencia-tipo-${indice}`}
                    type="text"
                    {...register(`evidencias.${indice}.tipo`)}
                  />
                  {errors.evidencias?.[indice]?.tipo && (
                    <p className="auth__campo-error">
                      {errors.evidencias[indice].tipo.message}
                    </p>
                  )}
                </div>

                <div className="panel__campo">
                  <label htmlFor={`evidencia-descripcion-${indice}`}>
                    Descripción
                  </label>
                  <textarea
                    id={`evidencia-descripcion-${indice}`}
                    rows={2}
                    {...register(`evidencias.${indice}.descripcion`)}
                  />
                  {errors.evidencias?.[indice]?.descripcion && (
                    <p className="auth__campo-error">
                      {errors.evidencias[indice].descripcion.message}
                    </p>
                  )}
                </div>

                <div className="panel__campo">
                  <label htmlFor={`evidencia-contenido-${indice}`}>
                    Contenido
                  </label>
                  <textarea
                    id={`evidencia-contenido-${indice}`}
                    rows={3}
                    {...register(`evidencias.${indice}.contenido`)}
                  />
                  {errors.evidencias?.[indice]?.contenido && (
                    <p className="auth__campo-error">
                      {errors.evidencias[indice].contenido.message}
                    </p>
                  )}
                </div>
              </div>
            ))}

            <button
              type="button"
              className="admin__accion"
              onClick={() =>
                agregarEvidencia({ tipo: "", descripcion: "", contenido: "" })
              }
            >
              Agregar evidencia
            </button>
          </fieldset>

          <fieldset className="admin__grupo">
            <legend>
              Pistas ({pistas.length}/{MAX_PISTAS})
            </legend>

            {pistas.length === 0 && (
              <p className="panel__texto">Este caso no tiene pistas.</p>
            )}

            {pistas.map((pista, indice) => (
              <div key={pista.id} className="panel__campo">
                <label htmlFor={`pista-${indice}`}>Pista {indice + 1}</label>
                <div className="admin__pista">
                  <input
                    id={`pista-${indice}`}
                    type="text"
                    {...register(`pistas.${indice}.texto`)}
                  />
                  <button
                    type="button"
                    className="ficha__btn-texto ficha__btn-texto--peligro"
                    onClick={() => quitarPista(indice)}
                  >
                    Quitar
                  </button>
                </div>
                {errors.pistas?.[indice]?.texto && (
                  <p className="auth__campo-error">
                    {errors.pistas[indice].texto.message}
                  </p>
                )}
              </div>
            ))}

            {pistas.length < MAX_PISTAS && (
              <button
                type="button"
                className="admin__accion"
                onClick={() => agregarPista({ texto: "" })}
              >
                Agregar pista
              </button>
            )}
          </fieldset>

          <fieldset className="admin__grupo">
            <legend>Solución</legend>

            <div className="panel__campo">
              <label htmlFor="motivo">Motivo del culpable</label>
              <textarea id="motivo" rows={3} {...register("solucion.motivo")} />
              {errors.solucion?.motivo && (
                <p className="auth__campo-error">
                  {errors.solucion.motivo.message}
                </p>
              )}
            </div>

            <div className="panel__campo">
              <label htmlFor="explicacionFinal">Explicación final</label>
              <textarea
                id="explicacionFinal"
                rows={6}
                {...register("solucion.explicacionFinal")}
              />
              {errors.solucion?.explicacionFinal && (
                <p className="auth__campo-error">
                  {errors.solucion.explicacionFinal.message}
                </p>
              )}
            </div>
          </fieldset>
        </form>

        {/* Barra lateral fija: estado, guardar e imagen principal */}
        <aside className="admin__lateral">
          <section className="panel__tarjeta admin__estado-caso">
                        <h2 className="panel__tarjeta-titulo">Estado</h2>
            <span className={`admin__estado admin__estado--${caso.estado}`}>
              {ETIQUETAS_ESTADO_CASO[caso.estado]}
            </span>
            <p className="panel__texto">{TEXTOS_ESTADO[caso.estado]}</p>

            <button
              type="submit"
              form={ID_FORMULARIO}
              className="btn"
              disabled={!isValid || !isDirty || ocupado}
            >
              {isSubmitting ? "Guardando..." : "Guardar cambios"}
            </button>

            {(esBorrador || esArchivado) && (
              <button
                type="button"
                className="admin__accion"
                onClick={publicar}
                disabled={ocupado || (isDirty && !isValid)}
              >
                {textoPublicar}
              </button>
            )}
            {(esBorrador || esArchivado) && isDirty && !isValid && (
              <p className="admin__ayuda">
                Corregí los errores del formulario para poder {verbo.toLowerCase()}.
              </p>
            )}

            {caso.estado === "publicado" && (
              <button
                type="button"
                className="btn btn--peligro"
                onClick={archivar}
                disabled={ocupado}
              >
                {archivando ? "Archivando..." : "Archivar caso"}
              </button>
            )}


            {mensajeExito && (
              <p className="panel__exito panel__aviso-temporal" role="status">
                {mensajeExito}
              </p>
            )}
            {error && (
              <p className="auth__error" role="alert">
                {error}
              </p>
            )}
          </section>

          <ImagenCaso caso={caso} onActualizado={actualizarCaso} />
        </aside>
      </div>
    </>
  );
};

export default CasoAdminPage;
