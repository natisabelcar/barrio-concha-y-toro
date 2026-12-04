/**
 * PARALLAX · Visor 2.5D por capas
 * ------------------------------------------------------------------
 * Monta las capas PNG de una escena una sobre otra dentro del "lienzo".
 * Cada capa guarda su `profundidad` (0 = lejana, 1 = cercana).
 *
 * activar()/desactivar(): vaivén suave + respuesta al puntero (se usa
 * en la cámara simulada). Pendiente para la entrega final: inclinación
 * real del teléfono (giroscopio).
 */

export function crearParallax({ lienzo, contenedorCapas }) {
  let capas = [];
  let movimiento = null; // { raf, alMover } mientras está activo

  /** Carga una imagen y resuelve cuando está lista (o falla sin bloquear). */
  function cargar(img) {
    if (img.complete && img.naturalWidth) return Promise.resolve();
    return new Promise((resolver) => {
      img.addEventListener('load', resolver, { once: true });
      img.addEventListener('error', () => {
        console.warn(`[parallax] No se pudo cargar la capa: ${img.src}`);
        resolver();
      }, { once: true });
    });
  }

  return {
    /** Construye las capas de la escena. Devuelve una promesa al terminar de cargar. */
    async montar(escena) {
      const { ancho, alto } = escena.proporcion;
      lienzo.style.setProperty('--proporcion', `${ancho} / ${alto}`);
      lienzo.style.setProperty('--proporcion-num', String(ancho / alto));

      contenedorCapas.replaceChildren();
      capas = escena.capas.map((capa, indice) => {
        const img = document.createElement('img');
        img.className = 'capa';
        img.src = capa.src;
        img.alt = '';
        img.decoding = 'async';
        img.draggable = false;
        img.dataset.capa = capa.id;
        img.style.setProperty('--profundidad', capa.profundidad);
        img.style.zIndex = String(indice);
        contenedorCapas.append(img);
        return { ...capa, img };
      });

      await Promise.all(capas.map((c) => cargar(c.img)));
      lienzo.classList.add('escena__lienzo--lista');
    },

    /** Devuelve el elemento <img> de una capa por su id. */
    capa(id) {
      return capas.find((c) => c.id === id)?.img ?? null;
    },

    /**
     * Activa el movimiento 2.5D: un vaivén suave (como una cámara en la
     * mano) más un desplazamiento según el puntero. Cada capa se mueve
     * en proporción a su `profundidad`. Respeta "reducir movimiento".
     */
    activar({ amplitud = 6, puntero = 10 } = {}) {
      this.desactivar();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      let px = 0;
      let py = 0;
      const alMover = (e) => {
        const r = lienzo.getBoundingClientRect();
        px = ((e.clientX - r.left) / r.width - 0.5) * 2;
        py = ((e.clientY - r.top) / r.height - 0.5) * 2;
      };
      window.addEventListener('pointermove', alMover);
      const inicio = performance.now();
      const cuadro = (ahora) => {
        const t = (ahora - inicio) / 1000;
        const sx = Math.sin(t * 0.7) * amplitud + Math.sin(t * 1.9) * amplitud * 0.3;
        const sy = Math.cos(t * 0.55) * amplitud * 0.6;
        capas.forEach(({ img, profundidad }) => {
          const k = 0.4 + profundidad;
          img.style.transform = `translate3d(${(sx - px * puntero) * k}px, ${(sy - py * puntero) * k}px, 0)`;
        });
        movimiento.raf = requestAnimationFrame(cuadro);
      };
      movimiento = { raf: requestAnimationFrame(cuadro), alMover };
    },

    desactivar() {
      if (!movimiento) return;
      cancelAnimationFrame(movimiento.raf);
      window.removeEventListener('pointermove', movimiento.alMover);
      movimiento = null;
      capas.forEach(({ img }) => { img.style.transform = ''; });
    },
  };
}
