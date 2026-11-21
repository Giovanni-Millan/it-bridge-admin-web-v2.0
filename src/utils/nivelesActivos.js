/*
 * Bridge v2.0 (21-nov-2026): niveles educativos con los que trabaja el sistema.
 *
 * Por decisión de la junta, el sistema se enfoca en Universidad (todas sus
 * modalidades, incluida Virtual) y en el módulo nuevo Preparatoria Virtual
 * (6 meses). Bachillerato, Secundaria y Autoplaneado se OCULTAN: sus datos
 * siguen intactos en la BD, solo dejan de mostrarse en las pantallas.
 *
 * Para reactivar un nivel basta con agregarlo a TIPOS_ACTIVOS.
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
  preparatoria_virtual: { label: "Preparatoria Virtual", badge: "bg-cyan-100 text-cyan-800" },
  bachillerato: { label: "Bachillerato", badge: "bg-red-100 text-red-700" },
  secundaria: { label: "Secundaria", badge: "bg-indigo-100 text-indigo-700" },
  autoplaneado: { label: "Autoplaneado", badge: "bg-green-100 text-green-700" },
};

export const etiquetaNivel = (tipo) => NIVELES[tipo]?.label ?? tipo ?? "";
export const badgeNivel = (tipo) => NIVELES[tipo]?.badge ?? "bg-gray-100 text-gray-700";

// Sede compartida por todos los admins (ver fn_admin_ve_sede / admin-api-v2).
export const SEDE_VIRTUAL_NOMBRE = "Virtual";
export const esSedeVirtual = (nombreSede) => nombreSede === SEDE_VIRTUAL_NOMBRE;
