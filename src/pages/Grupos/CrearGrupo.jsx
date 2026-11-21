import React, { useEffect, useMemo, useState } from "react";
import Navbar from "../../components/Navbar";
import { supabase } from "../../components/supabaseClient.js";
import { insertRows, updateRows } from "../../components/adminApi";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { Link, useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { mostrarError } from "../../utils/errorTraductor";
import { getAdminSesion } from "../../components/adminSesion.js";
import {
  MODALIDADES,
  MODALIDADES_ACTIVAS,
  esTipoActivo,
  esModalidadVirtual,
  etiquetaNivel,
  modalidadDe,
  tipoDeModalidad,
  SEDE_VIRTUAL_NOMBRE,
} from "../../utils/nivelesActivos.js";

// Alta y edición de grupo en un solo componente: rutas /Grupos/Crear y
// /Grupos/Editar/:id_grupo apuntan aquí, `modoEdicion` (si vino id_grupo
// por la URL) decide si precarga datos existentes y hace UPDATE en vez de
// INSERT.
//
// v2.0 (21-nov-2026) — 3 modalidades (decisión del usuario):
//   - Universidad: carreras presenciales; sede = la del admin (o cualquiera
//     presencial si es super admin). Nunca la sede Virtual.
//   - Universidad Virtual: solo carreras "... - Virtual"; sede Virtual fija.
//     En la BD es tipo='universidad' (no hay tipo propio).
//   - Preparatoria Virtual: SIN carrera (se asigna sola, por dentro, la
//     carrera fija "Preparatoria - Virtual"); sede Virtual fija.
// Un grupo viejo de un nivel oculto (bachillerato/secundaria/autoplaneado)
// se puede seguir editando: su nivel se muestra fijo y no se le cambia.
const PREFIJOS_OCULTOS = ["bachillerato", "secundaria", "autoplaneado"];
const NOMBRE_CARRERA_PREPA = "Preparatoria - Virtual";
const esCarreraVirtual = (nombre) => /-\s*virtual\s*$/i.test(nombre || "");

export default function CrearGrupo() {
  const navigate = useNavigate();
  const { id_grupo } = useParams();
  const modoEdicion = Boolean(id_grupo);

  const [carreras, setCarreras] = useState([]);
  const [loadingCarreras, setLoadingCarreras] = useState(true);
  const [cargandoGrupo, setCargandoGrupo] = useState(modoEdicion);
  const [guardando, setGuardando] = useState(false);
  const [sedes, setSedes] = useState([]);
  const adminSesion = getAdminSesion();
  const [modalidad, setModalidad] = useState("universidad");
  const [formData, setFormData] = useState({
    nombre: "",
    tipo: "universidad",
    id_carrera: "",
    cuatrimestre: "",
    semestre: "",
    periodo: "",
    anio: "",
    id_sede: adminSesion?.idSede ?? "",
  });

  const PERIODOS = ["ENE-ABR", "MAY-AGO", "SEP-DIC"];
  const anioActual = new Date().getFullYear();
  const AÑOS = Array.from({ length: 6 }, (_, i) => anioActual - 1 + i);

  useEffect(() => {
    fetchCarreras();
    fetchSedes();
    if (modoEdicion) fetchGrupo();
  }, [id_grupo]);

  const fetchSedes = async () => {
    const { data } = await supabase.from("sedes").select("*").order("nombre");
    setSedes(data || []);
  };

  const sedeVirtual = useMemo(
    () => sedes.find((s) => s.nombre === SEDE_VIRTUAL_NOMBRE) || null,
    [sedes]
  );

  // Sedes presenciales que este admin puede elegir: todas (menos Virtual) si
  // es super admin; si no, solo la suya.
  const sedesPresenciales = useMemo(() => {
    const presenciales = sedes.filter((s) => s.nombre !== SEDE_VIRTUAL_NOMBRE);
    if (adminSesion?.esSuperAdmin) return presenciales;
    return presenciales.filter((s) => s.id_sede === adminSesion?.idSede);
  }, [sedes, adminSesion?.esSuperAdmin, adminSesion?.idSede]);

  const fetchGrupo = async () => {
    setCargandoGrupo(true);
    const { data, error } = await supabase
      .from("grupos")
      .select("*, sedes(nombre), carrera(nombre)")
      .eq("id_grupo", id_grupo)
      .single();

    if (error || !data) {
      Swal.fire("Error", "No se pudo cargar el grupo a editar.", "error").then(() =>
        navigate("/Grupos")
      );
      return;
    }

    setModalidad(
      modalidadDe({ tipo: data.tipo, sede_nombre: data.sedes?.nombre, carrera_nombre: data.carrera?.nombre })
    );
    setFormData({
      nombre: data.nombre || "",
      tipo: data.tipo || "universidad",
      id_carrera: data.id_carrera ?? "",
      cuatrimestre: data.cuatrimestre ?? "",
      semestre: data.semestre ?? "",
      periodo: data.periodo ?? "",
      anio: data.anio ?? "",
      id_sede: data.id_sede ?? adminSesion?.idSede ?? "",
    });
    setCargandoGrupo(false);
  };

  const fetchCarreras = async () => {
    setLoadingCarreras(true);
    const { data, error } = await supabase
      .from("carrera")
      .select("*")
      .order("nombre");

    if (!error) setCarreras(data || []);
    setLoadingCarreras(false);
  };

  const carreraPrepa = useMemo(
    () => carreras.find((c) => c.nombre === NOMBRE_CARRERA_PREPA) || null,
    [carreras]
  );

  // Carreras que se ofrecen según la modalidad (por prefijo/sufijo del nombre).
  const carrerasFiltradas = useMemo(() => {
    return carreras.filter((c) => {
      const nombre = (c.nombre || "").toLowerCase();
      const esOculta = PREFIJOS_OCULTOS.some((p) => nombre.startsWith(p));
      const esPrepa = nombre.startsWith("preparatoria");
      if (PREFIJOS_OCULTOS.includes(formData.tipo)) return nombre.startsWith(formData.tipo);
      if (esOculta || esPrepa) return false;
      if (modalidad === "universidad_virtual") return esCarreraVirtual(c.nombre);
      return !esCarreraVirtual(c.nombre); // universidad presencial
    });
  }, [carreras, modalidad, formData.tipo]);

  const sedeFijaVirtual = esModalidadVirtual(modalidad);

  // Sede y carrera que se fijan solas según la modalidad.
  useEffect(() => {
    setFormData((prev) => {
      const next = { ...prev };
      if (sedeFijaVirtual && sedeVirtual) next.id_sede = sedeVirtual.id_sede;
      if (!sedeFijaVirtual && sedeVirtual && String(prev.id_sede) === String(sedeVirtual.id_sede)) {
        next.id_sede = adminSesion?.idSede ?? "";
      }
      if (modalidad === "preparatoria_virtual" && carreraPrepa) next.id_carrera = carreraPrepa.id_carrera;
      return next;
    });
  }, [modalidad, sedeFijaVirtual, sedeVirtual, carreraPrepa]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleModalidadChange = (nueva) => {
    setModalidad(nueva);
    setFormData({
      ...formData,
      tipo: tipoDeModalidad(nueva),
      id_carrera: "",
      cuatrimestre: "",
      semestre: "",
      periodo: "",
      anio: "",
    });
  };

  // OJO al reusar este formulario para crear un "grupo de regularización"
  // (materia puntual compartida entre carreras, ver ARQUITECTURA_SISTEMA.md
  // §9): id_carrera/cuatrimestre/semestre quedan NULL si el campo se deja
  // vacío, y eso es justo lo que ese patrón necesita — el trigger de la BD
  // que sincroniza la carrera del alumno al inscribirlo usa `coalesce`, así
  // que un grupo con estos campos en NULL no le pisa nada al alumno.
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (modalidad === "preparatoria_virtual" && !carreraPrepa) {
      Swal.fire("Falta configuración", `No existe la carrera interna "${NOMBRE_CARRERA_PREPA}" en el catálogo.`, "error");
      return;
    }

    setGuardando(true);

    try {
      const tipo = formData.tipo;
      const payload = {
        nombre: formData.nombre,
        tipo,
        id_carrera: formData.id_carrera ? parseInt(formData.id_carrera) : null,
        cuatrimestre:
          tipo === "universidad" && formData.cuatrimestre ? parseInt(formData.cuatrimestre) : null,
        semestre:
          (tipo === "bachillerato" || tipo === "secundaria") && formData.semestre
            ? parseInt(formData.semestre)
            : null,
        // Preparatoria Virtual: periodo NULL hasta definir su estructura de
        // 6 meses (pendiente por definir, ver Índice - Bridge.md).
        periodo:
          (tipo === "universidad" || tipo === "autoplaneado") && formData.periodo
            ? formData.periodo
            : null,
        anio: formData.anio ? parseInt(formData.anio) : null,
        // admin-api-v2 respeta la sede si es la propia o Virtual (o cualquiera
        // para el super admin); cualquier otra la fuerza a la del admin.
        ...(formData.id_sede ? { id_sede: parseInt(formData.id_sede) } : {}),
      };

      let idDestino = id_grupo;

      if (modoEdicion) {
        const { error } = await updateRows("grupos", "id_grupo", id_grupo, payload);

        if (error) throw error;
      } else {
        const { data: userData } = await supabase.auth.getUser();
        const { data, error } = await insertRows("grupos", [
          { ...payload, created_by: userData?.user?.id ?? null },
        ]);

        if (error) throw error;
        idDestino = data[0].id_grupo;
      }

      Swal.fire({
        title: modoEdicion ? "Grupo actualizado" : "Grupo creado",
        text: `"${formData.nombre}" se ${modoEdicion ? "actualizó" : "creó"} correctamente.`,
        icon: "success",
        confirmButtonColor: "#6D28D9",
      });

      navigate(`/Grupos/Detalle/${idDestino}`);
    } catch (err) {
      mostrarError(err, modoEdicion ? "actualizar el grupo" : "crear el grupo");
    } finally {
      setGuardando(false);
    }
  };

  if (cargandoGrupo) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-purple-50 to-purple-100">
        <Navbar titulo="Editar Grupo" />
        <div className="flex justify-center items-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </main>
    );
  }

  const tipoOculto = !esTipoActivo(formData.tipo);
  const nombreSedeActual =
    sedes.find((s) => String(s.id_sede) === String(formData.id_sede))?.nombre ||
    adminSesion?.sedeNombre ||
    "Tu sede";

  const estiloModalidad = (m, activa) => {
    const colores = {
      universidad: ["bg-purple-700 text-white border-purple-700", "text-purple-700 border-purple-200 hover:border-purple-400"],
      universidad_virtual: ["bg-cyan-700 text-white border-cyan-700", "text-cyan-700 border-cyan-200 hover:border-cyan-400"],
      preparatoria_virtual: ["bg-teal-700 text-white border-teal-700", "text-teal-700 border-teal-200 hover:border-teal-400"],
    };
    return activa ? colores[m][0] : `bg-white ${colores[m][1]}`;
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-purple-50 to-purple-100">
      <Navbar titulo={modoEdicion ? "Editar Grupo" : "Crear Grupo"} />

      <div className="mt-8 px-4 sm:px-10">
        <Link
          to={modoEdicion ? `/Grupos/Detalle/${id_grupo}` : "/Grupos"}
          className="inline-flex items-center gap-2 bg-purple-200 hover:bg-purple-400 text-purple-900 font-medium py-2 px-4 rounded-lg shadow-sm transition-all"
        >
          <FontAwesomeIcon icon={faArrowLeft} />
          {modoEdicion ? "Regresar al grupo" : "Regresar a Grupos"}
        </Link>
      </div>

      <div className="flex justify-center mt-12 px-4">
        <div className="bg-white w-full max-w-xl rounded-2xl shadow-lg border border-purple-200 p-8 mb-10">
          <h1 className="text-3xl font-semibold text-purple-800 text-center mb-8">
            {modoEdicion ? "Editar Grupo" : "Nuevo Grupo"}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nivel / modalidad
              </label>
              {tipoOculto ? (
                <p className="input bg-gray-100 text-gray-600 flex items-center">
                  {etiquetaNivel(formData.tipo)} (nivel ya no activo; se conserva sin cambios)
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {MODALIDADES_ACTIVAS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => handleModalidadChange(m)}
                      className={`py-2.5 px-2 rounded-lg font-medium border-2 transition-all ${estiloModalidad(m, modalidad === m)}`}
                    >
                      {MODALIDADES[m].label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sede</label>
              {sedeFijaVirtual ? (
                <p className="input bg-cyan-50 text-cyan-800 flex items-center">
                  {SEDE_VIRTUAL_NOMBRE} (alumnos de cualquier sede)
                </p>
              ) : sedesPresenciales.length > 1 ? (
                <select
                  name="id_sede"
                  value={formData.id_sede}
                  onChange={handleChange}
                  required
                  className="input bg-white"
                >
                  <option value="">Selecciona una sede...</option>
                  {sedesPresenciales.map((s) => (
                    <option key={s.id_sede} value={s.id_sede}>{s.nombre}</option>
                  ))}
                </select>
              ) : (
                <p className="input bg-gray-100 text-gray-600 flex items-center">
                  {nombreSedeActual}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre del grupo
              </label>
              <input
                type="text"
                name="nombre"
                placeholder={
                  modalidad === "preparatoria_virtual"
                    ? "Ej. Preparatoria Virtual - Generación ENE 2027"
                    : modalidad === "universidad_virtual"
                    ? "Ej. Derecho Virtual SEP-DIC 2026"
                    : "Ej. Derecho Sabatino SEP-DIC 2026"
                }
                value={formData.nombre}
                onChange={handleChange}
                required
                className="input"
              />
            </div>

            {modalidad !== "preparatoria_virtual" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Carrera y modalidad
                </label>
                <select
                  name="id_carrera"
                  value={formData.id_carrera}
                  onChange={handleChange}
                  required
                  disabled={loadingCarreras}
                  className="input bg-white"
                >
                  <option value="">
                    {loadingCarreras ? "Cargando carreras..." : "Selecciona una opción"}
                  </option>
                  {carrerasFiltradas.map((carrera) => (
                    <option key={carrera.id_carrera} value={carrera.id_carrera}>
                      {carrera.nombre}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {formData.tipo === "universidad" && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cuatrimestre (opcional)
                  </label>
                  <input
                    type="number"
                    name="cuatrimestre"
                    placeholder="Ej. 3"
                    value={formData.cuatrimestre}
                    onChange={handleChange}
                    min="1"
                    className="input"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Periodo
                    </label>
                    <select
                      name="periodo"
                      value={formData.periodo}
                      onChange={handleChange}
                      className="input bg-white"
                    >
                      <option value="">Selecciona...</option>
                      {PERIODOS.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Año
                    </label>
                    <select
                      name="anio"
                      value={formData.anio}
                      onChange={handleChange}
                      className="input bg-white"
                    >
                      <option value="">Selecciona...</option>
                      {AÑOS.map((a) => (
                        <option key={a} value={a}>{a}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            {modalidad === "preparatoria_virtual" && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Año de inicio
                  </label>
                  <select
                    name="anio"
                    value={formData.anio}
                    onChange={handleChange}
                    className="input bg-white"
                  >
                    <option value="">Selecciona...</option>
                    {AÑOS.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>
                <p className="text-xs text-gray-500">
                  Programa de 6 meses con una calificación final por materia, sin carreras. La
                  división del programa en módulos o periodos todavía está por definirse.
                </p>
              </>
            )}

            {/* Niveles ocultos: solo al editar un grupo viejo, se conservan sus campos. */}
            {formData.tipo === "autoplaneado" && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Periodo</label>
                  <select name="periodo" value={formData.periodo} onChange={handleChange} className="input bg-white">
                    <option value="">Selecciona...</option>
                    {PERIODOS.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Año</label>
                  <select name="anio" value={formData.anio} onChange={handleChange} className="input bg-white">
                    <option value="">Selecciona...</option>
                    {AÑOS.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {(formData.tipo === "bachillerato" || formData.tipo === "secundaria") && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {formData.tipo === "secundaria" ? "Grado" : "Semestre"}
                  </label>
                  <select name="semestre" value={formData.semestre} onChange={handleChange} className="input bg-white">
                    <option value="">Selecciona...</option>
                    {(formData.tipo === "secundaria" ? [1, 2, 3] : [1, 2, 3, 4, 5, 6]).map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Año</label>
                  <select name="anio" value={formData.anio} onChange={handleChange} className="input bg-white">
                    <option value="">Selecciona...</option>
                    {AÑOS.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="flex justify-center pt-4">
              <button
                type="submit"
                disabled={guardando}
                className="bg-purple-700 hover:bg-purple-900 text-white font-medium py-2 px-10 rounded-md shadow-md transition-all disabled:opacity-60"
              >
                {guardando
                  ? "Guardando..."
                  : modoEdicion
                  ? "Guardar cambios"
                  : "Crear grupo"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
