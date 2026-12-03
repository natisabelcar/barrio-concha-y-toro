/**
 * HOTSPOTS · Puntos interactivos sobre la ilustración
 * ------------------------------------------------------------------
 * Crea un botón por cada elemento de la escena, ubicado con las
 * coordenadas en % de data/elementos.js. Al tocarlo anuncia el evento
 * `elemento:seleccionar` en el bus.
 *
 * Son <button> reales: funcionan con el dedo, el mouse y el teclado.
 */

export function crearHotspots({ contenedor, bus }) {
  let botones = new Map();

  return {
    montar(escena, elementos) {
      contenedor.replaceChildren();
      botones = new Map();

      escena.elementos.forEach((id, indice) => {
        const el = elementos[id];
        if (!el) return console.warn(`[hotspots] Elemento no encontrado: ${id}`);

        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'hotspot';
        boton.style.setProperty('--x', `${el.hotspot.x}%`);
        boton.style.setProperty('--y', `${el.hotspot.y}%`);
        boton.style.setProperty('--retraso', `${indice * 120}ms`);
        boton.setAttribute('aria-label', `Descubrir: ${el.nombre}`);
        boton.dataset.elemento = id;

        const punto = document.createElement('span');
        punto.className = 'hotspot__punto';
        punto.setAttribute('aria-hidden', 'true');

        const etiqueta = document.createElement('span');
        etiqueta.className = 'hotspot__etiqueta';
        etiqueta.setAttribute('aria-hidden', 'true');
        etiqueta.textContent = el.nombre;

        boton.append(punto, etiqueta);
        boton.addEventListener('click', () => {
          bus.dispatchEvent(new CustomEvent('elemento:seleccionar', { detail: { id } }));
        });

        contenedor.append(boton);
        botones.set(id, boton);
      });
    },

    /** Resalta el hotspot activo (o ninguno con null). */
    marcarActivo(id) {
      botones.forEach((boton, clave) => {
        boton.classList.toggle('hotspot--activo', clave === id);
      });
    },

    /** Devuelve el botón de un elemento (para devolverle el foco al cerrar). */
    boton(id) {
      return botones.get(id) ?? null;
    },
  };
}
