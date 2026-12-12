/*
 * DECORACIÓN DE NAVIDAD (temporal): nieve sutil y serie de luces.
 *
 * PARA QUITARLA:    NAVIDAD_ACTIVA = false
 * PARA REGRESARLA:  NAVIDAD_ACTIVA = true
 *
 * OJO: este archivo está duplicado idéntico en los 4 portales web
 * (src/components/DecoracionNavidad.jsx). Si cambias uno, cambia los 4.
 * Se monta en src/main.jsx. Ver ARQUITECTURA_SISTEMA.md §13.
 *
 * No intercepta clics, queda debajo de los modales, no sale al imprimir y
 * respeta "reducir movimiento" del dispositivo (sin nieve, luces fijas).
 */
export const NAVIDAD_ACTIVA = true;

const TOTAL_COPOS = 32; // en celular solo se muestra la mitad
const azar = (min, max) => min + Math.random() * (max - min);

const COPOS = Array.from({ length: TOTAL_COPOS }, () => {
  const duracion = azar(12, 24);
  return {
    left: `${azar(0, 100)}%`,
    width: azar(6, 12),
    opacity: azar(0.45, 0.85),
    "--deriva": `${azar(-50, 50)}px`,
    animationDuration: `${duracion}s`,
    // Retraso negativo: al abrir la página la nieve ya viene cayendo.
    animationDelay: `${-azar(0, duracion)}s`,
  };
});

// Un tramo de la serie: cable de 180px con 5 focos [x, y, color].
const ANCHO_TRAMO = 180;
const TRAMOS = 22; // cubre pantallas de hasta 3960px; lo que sobra se recorta
const FOCOS = [
  [18, 7.4, "#f87171"],
  [54, 12.4, "#fcd34d"],
  [90, 14, "#4ade80"],
  [126, 12.4, "#60a5fa"],
  [162, 7.4, "#fcd34d"],
];

const ESTILOS = `
.navidad-nieve{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:20}
.navidad-copo{position:absolute;top:0;aspect-ratio:1;border-radius:50%;
  background:radial-gradient(circle,#dfe5ff 0,#b4c1f5 40%,rgba(165,180,240,0) 72%);
  animation:navidad-caer linear infinite}
@keyframes navidad-caer{
  from{transform:translate3d(0,-12px,0)}
  50%{transform:translate3d(var(--deriva),50vh,0)}
  to{transform:translate3d(0,102vh,0)}}
.navidad-luces{position:absolute;top:0;left:0;width:100%;height:32px;display:flex;
  overflow:hidden;pointer-events:none;z-index:20}
.navidad-luces svg{flex:none;display:block}
.navidad-foco{animation:navidad-brillo 3.2s ease-in-out infinite}
.navidad-foco.alterno{animation-delay:-1.6s}
@keyframes navidad-brillo{0%,100%{opacity:1}50%{opacity:.4}}
@media (max-width:640px){.navidad-copo:nth-child(even){display:none}}
@media (prefers-reduced-motion:reduce){
  .navidad-nieve{display:none}
  .navidad-foco{animation:none}}
@media print{.navidad-nieve,.navidad-luces{display:none}}
`;

export default function DecoracionNavidad() {
  if (!NAVIDAD_ACTIVA) return null;

  return (
    <div aria-hidden="true">
      <style>{ESTILOS}</style>

      <div className="navidad-luces">
        {Array.from({ length: TRAMOS }, (_, t) => (
          <svg key={t} width={ANCHO_TRAMO} height="32" viewBox={`0 0 ${ANCHO_TRAMO} 32`}>
            <path d="M0 0 Q90 28 180 0" fill="none" stroke="#14532d" strokeWidth="1.5" />
            {FOCOS.map(([x, y, color], i) => (
              <g key={x} className={`navidad-foco${(t + i) % 2 ? " alterno" : ""}`}>
                <circle cx={x} cy={y + 8} r="8" fill={color} opacity="0.25" />
                <rect x={x - 2} y={y} width="4" height="4" rx="1" fill="#166534" />
                <ellipse cx={x} cy={y + 8.5} rx="3.5" ry="5" fill={color} />
              </g>
            ))}
          </svg>
        ))}
      </div>

      <div className="navidad-nieve">
        {COPOS.map((estilo, i) => (
          <span key={i} className="navidad-copo" style={estilo} />
        ))}
      </div>
    </div>
  );
}
