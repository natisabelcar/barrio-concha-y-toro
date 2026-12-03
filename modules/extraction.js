/**
 * EXTRACCIÓN · El elemento se "desprende" de la ilustración
 * ------------------------------------------------------------------
 * Toma el recorte PNG del elemento, lo coloca exactamente sobre su
 * posición en la escena y lo traslada a una zona destacada de la
 * pantalla, mientras un velo atenúa el resto.
 *
 * ETAPA 1: traslado simple (base técnica, sin coreografía).
 * ETAPA 4: aquí se construirá el momento principal: elevación con
 *          sombra, leve giro 2.5D, hueco en la fachada, etc.
 */

const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function crearExtraccion({ capa, pieza, lienzo }) {
  let actual = null; // { elemento, origen, animacion }

  /** Rectángulo (en px de pantalla) que ocupa el recorte dentro de la escena. */
  function rectOrigen(recorte) {
    const r = lienzo.getBoundingClientRect();
    return {
      x: r.left + (recorte.x / 100) * r.width,
      y: r.top + (recorte.y / 100) * r.height,
      ancho: (recorte.ancho / 100) * r.width,
      alto: (recorte.alto / 100) * r.height,
    };
  }

  /**
   * Zona de destino: espacio libre que deja la ficha.
   * Móvil: mitad superior. Escritorio: a la izquierda del panel.
   */
  function rectDestino(origen) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const escritorio = window.matchMedia('(min-width: 900px) and (orientation: landscape)').matches;
    const zona = escritorio
      ? { x: 0, y: 0, ancho: vw - Math.min(440, vw * 0.4), alto: vh }
      : { x: 0, y: 56, ancho: vw, alto: vh * 0.42 - 56 };

    const margen = 24;
    const escala = Math.min(
      (zona.ancho - margen * 2) / origen.ancho,
      (zona.alto - margen * 2) / origen.alto,
      3
    );
    const ancho = origen.ancho * escala;
    const alto = origen.alto * escala;
    return {
      x: zona.x + (zona.ancho - ancho) / 2,
      y: zona.y + (zona.alto - alto) / 2,
      ancho,
      alto,
    };
  }

  function transformDe(origen, destino) {
    const dx = destino.x - origen.x;
    const dy = destino.y - origen.y;
    const s = destino.ancho / origen.ancho;
    return `translate(${dx}px, ${dy}px) scale(${s})`;
  }

  return {
    /** Extrae el elemento. Resuelve cuando la animación termina. */
    async extraer(elemento) {
      const origen = rectOrigen(elemento.recorte);
      const destino = rectDestino(origen);

      if (pieza.getAttribute('src') !== elemento.recorte.src) pieza.src = elemento.recorte.src;
      pieza.alt = elemento.nombre;
      Object.assign(pieza.style, {
        left: `${origen.x}px`,
        top: `${origen.y}px`,
        width: `${origen.ancho}px`,
        height: `${origen.alto}px`,
      });

      try { await pieza.decode(); } catch { /* si falla, igual continúa */ }

      capa.classList.add('extraccion--activa');
      const fin = transformDe(origen, destino);
      const animacion = pieza.animate(
        [{ transform: 'none' }, { transform: fin }],
        { duration: sinMovimiento() ? 0 : 550, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' }
      );
      actual = { elemento, animacion };
      await animacion.finished.catch(() => {});
    },

    /** Devuelve el elemento a su lugar y oculta la capa. */
    async devolver() {
      if (!actual) return;
      const { animacion } = actual;
      actual = null;
      capa.classList.remove('extraccion--activa');
      animacion.reverse();
      await animacion.finished.catch(() => {});
      animacion.cancel();
    },

    /** Oculta todo al instante (por ejemplo, al salir de la escena). */
    reiniciar() {
      actual?.animacion.cancel();
      actual = null;
      capa.classList.remove('extraccion--activa');
    },

    activo: () => actual?.elemento ?? null,
  };
}
