/**
 * PARALLAX · Visor 2.5D por capas
 * ------------------------------------------------------------------
 * Monta las capas PNG de una escena una sobre otra dentro del "lienzo".
 * Cada capa guarda su `profundidad` (0 = lejana, 1 = cercana).
 *
 * ETAPA 1: solo monta y apila las capas (imagen estática).
 * ETAPA 5: aquí se agregará el movimiento según el puntero, el scroll
 *          y la inclinación del teléfono (métodos activar/desactivar).
 */

export function crearParallax({ lienzo, contenedorCapas }) {
  let capas = [];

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

    // Se implementan en la Etapa 5
    activar() {},
    desactivar() {},
  };
}
