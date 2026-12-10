# Versiones — Bridge Admin

Convención de numeración: `MAYOR.FUNCIÓN.CAMBIO`

- **MAYOR** (1er número): se incrementa solo en hitos grandes, a criterio manual.
- **FUNCIÓN** (2do número): se incrementa al implementar una función nueva. Al subir este número, **CAMBIO se reinicia a 0**.
- **CAMBIO** (3er número): se incrementa con cada corrección/ajuste dentro de la función actual (bugs, retoques, mejoras menores).

Cada versión se documenta aquí con lo que trae, de la más reciente a la más antigua.

**Nota:** el número de versión se sincroniza entre los 4 portales web (admin, docente, alumno, psicólogo) cuando el cambio toca a todos por igual — cada repo mantiene su propio `versiones.md`.

---

## 2.1.0 — 2026-12-10

Decoración de Navidad (temporal) en los 4 portales web.

- Nieve sutil y una serie de luces en la parte superior, también en el Login. No estorba los clics, queda debajo de los modales, no sale al imprimir y respeta "reducir movimiento" del dispositivo.
- Componente nuevo `src/components/DecoracionNavidad.jsx`, idéntico en los 4 repos y montado en `src/main.jsx`.
- **Para quitarla:** `NAVIDAD_ACTIVA = false` en ese archivo, en los 4 portales, y publicar.

## 2.0.0 — 2026-12-10

**Bridge v2.0.** Por decisión de la junta, el sistema se enfoca en Universidad (incluida Virtual) y en el módulo nuevo Preparatoria Virtual.

- **Tres modalidades** al crear grupos e inscribir alumnos: Universidad, Universidad Virtual y Preparatoria Virtual (6 meses, sin carrera).
- **Sede Virtual** compartida: cualquier admin puede gestionarla e inscribir ahí a alumnos y docentes de cualquier plantel. El alumno conserva su sede de origen.
- **Bloqueo presencial/virtual**: un alumno no puede estar en ambas modalidades en el mismo periodo. La pantalla lo avisa y la base de datos lo impide.
- **Niveles ocultos** (Bachillerato, Secundaria y Autoplaneado) en todas las pantallas. Sus datos no se borraron.
- **Asistencia oculta** (`ASISTENCIA_VISIBLE = false` en `utils/nivelesActivos.js`).
- **Pendientes**: un grupo sin periodo ya no desaparece al filtrar por periodo.
- **Backend**: usa la Edge Function `admin-api-v2`. La anterior, `admin-api`, sigue desplegada porque la necesita la v1.

**Para regresar a la versión anterior (v1.3.1):** quedó guardada en la rama `v1-estable` y en la etiqueta `v1.3.1`.

- Lo más rápido: en Netlify → Deploys, abrir el último deploy de v1.3.1 y pulsar "Publish deploy".
- Por código, sin reescribir historial: `git checkout master`, `git revert --no-edit v1.3.1..v2.0.0` y `git push`. Si ya hay commits posteriores a v2.0.0, revisar antes si dependen de ella.
- Regresar los 3 portales (admin, docente y alumno) juntos. La base de datos no se revierte: sus cambios son aditivos y funcionan con la v1.

## 1.3.1 — 2026-10-01

Fix: el formulario "Inscribir Alumnos" (`/InscribirAlumnos`) no forzaba mayúsculas en nombre/apellido paterno/apellido materno — guardaba el texto tal cual lo escribiera el admin, rompiendo la convención del resto del sistema (alumnos siempre en mayúsculas en todas las pantallas que los listan).

- Los 3 inputs ahora son controlados (`value={formData...}`) y `handleChange` fuerza `.toUpperCase()` en esos 3 campos antes de guardarlos en `formData` — se ve en mayúsculas mientras se escribe, y así es como queda en la BD.
- No afecta la generación de correo/contraseña (`normalizarTexto` ya normalizaba a minúsculas internamente, independiente de cómo venga el input).

## 1.3.0 — 2026-09-30

Pie de página del sistema, con la autoría, en los 4 portales web (admin, docente, alumno, psicólogo).

- Texto: "Sistema Bridge · Creado por Ing. Giovanni Millán Guevara · Todos los derechos reservados © {año}".
- Fondo morado de marca (`bg-purple-950`, el mismo tono del Navbar), aparece al final del contenido de cada página (no fijo/flotante).
- Se monta en `RutaProtegida.jsx`, justo después del `<Outlet/>` — por diseño **nunca aparece en el Login**, solo una vez que hay sesión válida y se renderizan las rutas protegidas.
- Componente nuevo `components/Footer.jsx`, igual en los 4 repos.

## 1.2.1 — 2026-09-30

Alta de "capturar y editar calificaciones" para el admin en **Calificaciones de la Materia** (`/Grupos/Detalle/:id_grupo/Calificaciones/:materia`).

- Antes el admin solo podía ver, bloquear/desbloquear y exportar — no existía ningún input para capturar nota.
- Ahora cada calificación ya capturada tiene un ícono de editar (lápiz) que abre un diálogo para cambiar el valor, **sin importar si está bloqueada** (el candado solo restringe al Portal del Docente, nunca a este panel de admin).
- Cada fila "Sin capturar" tiene un botón "+ Capturar" para darla de alta desde cero.
- Aplica a los dos esquemas que maneja la pantalla: Universidad/Autoplaneado (`calificaciones`, una sola nota) y Bachillerato/Secundaria (`calificaciones_parciales`, 3 parciales — requiere que la materia ya tenga profesor asignado en el grupo, porque esa tabla exige `id_profesor`).
- Usa la Edge Function `admin-api` ya existente (mismo camino que "Bloquear/Desbloquear todas"), que ya valida sede y rol de admin — no se tocó el backend.
