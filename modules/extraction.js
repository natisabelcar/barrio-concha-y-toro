/**
 * EXTRACCIÓN · El elemento se "desprende" de la ilustración
 * ------------------------------------------------------------------
 * Toma el recorte PNG de cada pieza, lo coloca exactamente sobre su
 * posición en la imagen de origen (el "lienzo") y lo traslada a una
 * zona destacada de la pantalla, mientras un velo atenúa el resto.
 * Es el momento principal de la experiencia.
 *
 * Admite una o varias piezas a la vez (p. ej., los dos mascarones):
 *   extraer({ recorte })            → una pieza (escena de la Etapa 1)
 *   extraer({ recortes: [a, b] })   → varias piezas, lado a lado
 *
 * Opciones:
 *   lienzo     elemento sobre el que se miden las coordenadas en %
 *   zona       'ficha' (deja espacio a la ficha) | 'centro'
 *   escalaMax  ampliación máxima (evita pixelar recortes pequeños)
 */

const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function crearExtraccion({ capa, pieza, lienzo: lienzoBase }) {
  let actual = null; // { elemento, animaciones }
  const piezas = [pieza];

  /** Devuelve (creando si hace falta) tantas <img> como piezas se necesiten. */
  function prepararPiezas(n) {
    while (piezas.length < n) {
      const img = pieza.cloneNode();
      img.removeAttribute('id');
      capa.append(img);
      piezas.push(img);
    }
    piezas.forEach((img, i) => { img.hidden = i >= n; });
    return piezas.slice(0, n);
  }

  /** Rectángulo (en px de pantalla) que ocupa el recorte dentro del lienzo. */
  function rectOrigen(recorte, lienzo) {
    const r = lienzo.getBoundingClientRect();
    return {
      x: r.left + (recorte.x / 100) * r.width,
      y: r.top + (recorte.y / 100) * r.height,
      ancho: (recorte.ancho / 100) * r.width,
      alto: (recorte.alto / 100) * r.height,
    };
  }

  /** Zona libre de la pantalla donde se exhiben las piezas. */
  function zonaDestino(tipo) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const escritorio = window.matchMedia('(min-width: 900px) and (orientation: landscape)').matches;
    if (tipo === 'centro') return { x: 0, y: vh * 0.12, ancho: vw, alto: vh * 0.56 };
    return escritorio
      ? { x: 0, y: 0, ancho: vw - Math.min(440, vw * 0.4), alto: vh }
      : { x: 0, y: 56, ancho: vw, alto: vh * 0.42 - 56 };
  }

  /** Distribuye las piezas lado a lado, con una escala común, centradas en la zona. */
  function rectsDestino(origenes, zona, escalaMax) {
    const margen = 24;
    const separacion = 20;
    const anchoTotal = origenes.reduce((s, o) => s + o.ancho, 0);
    const altoMax = Math.max(...origenes.map((o) => o.alto));
    const libre = zona.ancho - margen * 2 - separacion * (origenes.length - 1);
    const escala = Math.min(libre / anchoTotal, (zona.alto - margen * 2) / altoMax, escalaMax);

    const anchoGrupo = anchoTotal * escala + separacion * (origenes.length - 1);
    let x = zona.x + (zona.ancho - anchoGrupo) / 2;
    return origenes.map((o) => {
      const r = { x, y: zona.y + (zona.alto - o.alto * escala) / 2, ancho: o.ancho * escala, alto: o.alto * escala };
      x += r.ancho + separacion;
      return r;
    });
  }

  function transformDe(origen, destino, extra = '') {
    const dx = destino.x - origen.x;
    const dy = destino.y - origen.y;
    const s = destino.ancho / origen.ancho;
    return `translate(${dx}px, ${dy}px) scale(${s}) ${extra}`;
  }

  return {
    /** Extrae la(s) pieza(s). Resuelve cuando la animación termina. */
    async extraer(elemento, { lienzo = lienzoBase, zona = 'ficha', escalaMax = 3 } = {}) {
      const recortes = elemento.recortes ?? [elemento.recorte];
      const imgs = prepararPiezas(recortes.length);
      const origenes = recortes.map((r) => rectOrigen(r, lienzo));
      const destinos = rectsDestino(origenes, zonaDestino(zona), escalaMax);

      await Promise.all(imgs.map(async (img, i) => {
        if (img.getAttribute('src') !== recortes[i].src) img.src = recortes[i].src;
        img.alt = i === 0 ? elemento.nombre ?? '' : '';
        const o = origenes[i];
        Object.assign(img.style, { left: `${o.x}px`, top: `${o.y}px`, width: `${o.ancho}px`, height: `${o.alto}px` });
        try { await img.decode(); } catch { /* si falla, igual continúa */ }
      }));

      capa.classList.add('extraccion--activa');
      const quieto = sinMovimiento();
      const animaciones = imgs.map((img, i) => {
        const o = origenes[i];
        const d = destinos[i];
        // 1) se despega (leve elevación) · 2) vuela con un giro 2.5D · 3) se asienta
        const despegue = `translate(0px, ${-o.alto * 0.08}px) scale(1.06) rotateX(8deg)`;
        const vuelo = transformDe(o, d, `rotateY(${i % 2 ? -14 : 14}deg) rotateX(6deg)`);
        return img.animate(
          [
            { transform: 'none', filter: 'drop-shadow(0 0 0 rgba(43,38,32,0))' },
            { transform: despegue, filter: 'drop-shadow(0 10px 10px rgba(43,38,32,.35))', offset: 0.22 },
            { transform: vuelo, offset: 0.78 },
            { transform: transformDe(o, d), filter: 'drop-shadow(0 22px 24px rgba(43,38,32,.35))' },
          ],
          { duration: quieto ? 0 : 1100, delay: quieto ? 0 : i * 90, easing: 'cubic-bezier(.3,.6,.2,1)', fill: 'forwards' }
        );
      });
      actual = { elemento, animaciones };
      await Promise.all(animaciones.map((a) => a.finished.catch(() => {})));
    },

    /** Devuelve las piezas a su lugar y oculta la capa. */
    async devolver() {
      if (!actual) return;
      const { animaciones } = actual;
      actual = null;
      capa.classList.remove('extraccion--activa');
      animaciones.forEach((a) => a.reverse());
      await Promise.all(animaciones.map((a) => a.finished.catch(() => {})));
      animaciones.forEach((a) => a.cancel());
    },

    /** Oculta todo al instante (por ejemplo, al cambiar de pantalla). */
    reiniciar() {
      actual?.animaciones.forEach((a) => a.cancel());
      actual = null;
      capa.classList.remove('extraccion--activa');
    },

    activo: () => actual?.elemento ?? null,
  };
}
