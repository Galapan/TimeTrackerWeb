/**
 * La entrada: Conti, solo en línea, duerme en el centro mientras la página se carga y se va
 * despertando. Con todo listo vuela a su lugar, toma color y la página se abre (conti/intro.ts).
 * Este dibujo se ve desde el primer cuadro, sin JavaScript, y tiene la misma forma que el Conti
 * animado, que lo releva en cuanto llega.
 */
export function Reveal() {
  return (
    <div aria-hidden id="entrada" className="reveal">
      <style>{COVER}</style>
      <svg aria-hidden viewBox="40 40 120 120" className="reveal-conti">
        <circle cx="100" cy="100" r="60" fill="none" stroke="#f6f2ea" strokeWidth="2" />
        <g fill="#f6f2ea" opacity=".8">
          <path d={CLOSED} />
          <path d={CLOSED} transform="translate(29)" />
        </g>
      </svg>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: es un texto fijo de este archivo. */}
      <script dangerouslySetInnerHTML={{ __html: GIVE_UP }} />
    </div>
  );
}

/**
 * Cubre la página mientras se carga; intro.ts la recorta en círculo alrededor de Conti cuando él ya
 * llegó a su lugar. Va dentro del HTML, y no en globals.css, porque se ve antes de que lleguen los
 * estilos: sin esto, el dibujo asoma como un círculo negro enorme.
 */
const COVER = `
.reveal { display: none; }
@media (prefers-reduced-motion: no-preference) and (scripting: enabled) {
  :root:not([data-intro=done]) .reveal { position: fixed; inset: 0; z-index: 50; display: grid; place-items: center; background: #0f1b2d; }
  .reveal-conti { width: clamp(9rem, 30vmin, 17rem); overflow: visible; }
}
`;

/** El ojo cerrado de aura-cristal.js. */
const CLOSED =
  'M79 99C79 99.55 81.91 100 85.5 100C89.09 100 92 99.55 92 99C92 100.93 89.09 102.5 85.5 102.5C81.91 102.5 79 100.93 79 99Z';

// Si el JavaScript de la página nunca llega, la página se muestra de todos modos.
const GIVE_UP = `setTimeout(() => {
  const { dataset } = document.documentElement;
  if (!('intro' in dataset)) dataset.intro = 'done';
}, 12000)`;
