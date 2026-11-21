/*
 * Bridge v2.0 (21-nov-2026): niveles educativos con los que trabaja el sistema.
 *
 * Por decisión de la junta, el sistema se enfoca en Universidad (todas sus
 * modalidades, incluida Virtual) y en el módulo nuevo Preparatoria Virtual
 * (6 meses). Bachillerato, Secundaria y Autoplaneado se OCULTAN: sus datos
 * siguen intactos en la BD, solo dejan de mostrarse en las pantallas.
 *
 * Para reactivar un nivel basta con agregarlo a TIPOS_ACTIVOS.
 *
 * OJO: este archivo está duplicado idéntico en bridge-admin-web,
 * bridge-docente-front y bridge-alumno-front (src/utils/nivelesActivos.js).
 * Si cambias uno, cambia los 3.
 */

export const TIPOS_ACTIVOS = ["universidad", "preparatoria_virtual"];

export const esTipoActivo = (tipo) => TIPOS_ACTIVOS.includes(tipo);

// Niveles que se califican con 1 sola nota final (tabla `calificaciones`).
// El resto (bachillerato/secundaria) usa 3 parciales (`calificaciones_parciales`).
const TIPOS_UNA_NOTA = ["universidad", "autoplaneado", "preparatoria_virtual"];
export const usaCalificacionUnica = (tipo) => TIPOS_UNA_NOTA.includes(tipo);

// Etiqueta y colores (clases Tailwind) por nivel. Se mantienen los de los
// niveles ocultos para que los grupos/historial viejos se sigan viendo bien
// si alguien los abre por URL directa.
export const NIVELES = {
  universidad: { label: "Universidad", badge: "bg-blue-100 text-blue-700" },
  preparatoria_virtual: { label: "Preparatoria Virtual", badge: "bg-teal-100 text-teal-800" },
  bachillerato: { label: "Bachillerato", badge: "bg-red-100 text-red-700" },
  secundaria: { label: "Secundaria", badge: "bg-indigo-100 text-indigo-700" },
  autoplaneado: { label: "Autoplaneado", badge: "bg-green-100 text-green-700" },
};

export const etiquetaNivel = (tipo) => NIVELES[tipo]?.label ?? tipo ?? "";
export const badgeNivel = (tipo) => NIVELES[tipo]?.badge ?? "bg-gray-100 text-gray-700";

// Sede compartida por todos los admins (ver fn_admin_ve_sede / admin-api-v2).
export const SEDE_VIRTUAL_NOMBRE = "Virtual";
export const esSedeVirtual = (nombreSede) => nombreSede === SEDE_VIRTUAL_NOMBRE;

/*
 * MODALIDADES (decisión del usuario, 21-nov-2026): en todas las pantallas un
 * grupo se presenta como Universidad, Universidad Virtual o Preparatoria
 * Virtual. "Universidad Virtual" NO es un tipo propio en la BD: es un grupo
 * `tipo='universidad'` en la sede Virtual (o con carrera "... - Virtual").
 * Preparatoria Virtual no maneja carreras: internamente usa la carrera fija
 * "Preparatoria - Virtual", pero nunca se le pide ni se le muestra al usuario.
 * Un alumno no puede estar en presencial y en virtual al mismo tiempo
 * (lo bloquea la BD: fn_conflicto_modalidad / trg_bloquear_presencial_y_virtual).
 */
export const MODALIDADES_ACTIVAS = ["universidad", "universidad_virtual", "preparatoria_virtual"];

export const MODALIDADES = {
  universidad: { label: "Universidad", badge: "bg-blue-100 text-blue-700" },
  universidad_virtual: { label: "Universidad Virtual", badge: "bg-cyan-100 text-cyan-800" },
  preparatoria_virtual: { label: "Preparatoria Virtual", badge: "bg-teal-100 text-teal-800" },
};

export const esModalidadVirtual = (modalidad) =>
  modalidad === "universidad_virtual" || modalidad === "preparatoria_virtual";

// Tipo que se guarda en la BD para cada modalidad.
export const tipoDeModalidad = (modalidad) =>
  modalidad === "universidad_virtual" ? "universidad" : modalidad;

// Modalidad de un grupo a partir de lo que ya traen las vistas
// (tipo + sede_nombre + carrera_nombre).
export function modalidadDe({ tipo, sede_nombre, carrera_nombre } = {}) {
  if (tipo === "preparatoria_virtual") return "preparatoria_virtual";
  if (
    tipo === "universidad" &&
    (esSedeVirtual(sede_nombre) || /-\s*virtual\s*$/i.test(carrera_nombre || ""))
  ) {
    return "universidad_virtual";
  }
  return tipo;
}

export const etiquetaModalidad = (grupo) =>
  MODALIDADES[modalidadDe(grupo)]?.label ?? etiquetaNivel(grupo?.tipo);
export const badgeModalidad = (grupo) =>
  MODALIDADES[modalidadDe(grupo)]?.badge ?? badgeNivel(grupo?.tipo);

// Preparatoria Virtual no tiene carrera visible: ocultar ese renglón.
export const muestraCarrera = (grupo) => grupo?.tipo !== "preparatoria_virtual";

/*
 * Función de ASISTENCIA (tomar/consultar lista): OCULTA en v2.0 por decisión
 * del usuario (21-nov-2026), para admin y docentes. Se ocultan los botones y
 * las rutas redirigen; los registros de la tabla `asistencias` NO se tocan.
 * Para reactivarla basta con poner esto en true (en los 3 repos).
 */
export const ASISTENCIA_VISIBLE = false;

// Prefijos de carrera de los niveles ocultos (para filtrar catálogos de carreras).
export const PREFIJOS_CARRERA_OCULTOS = ["bachillerato", "secundaria", "autoplaneado"];
export const esCarreraDeNivelOculto = (nombreCarrera) =>
  PREFIJOS_CARRERA_OCULTOS.some((p) => (nombreCarrera || "").toLowerCase().startsWith(p));
