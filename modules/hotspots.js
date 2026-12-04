/**
 * HOTSPOTS · Puntos interactivos sobre una imagen
 * ------------------------------------------------------------------
 * Crea botones ubicados con coordenadas en % sobre una ilustración.
 * Son <button> reales: funcionan con el dedo, el mouse y el teclado.
 *
 * Usos:
 *  - montar(escena, elementos): puntos de la escena ilustrada (Etapa 1).
 *    Al tocarlos anuncia `elemento:seleccionar` en el bus.
 *  - montarPuntos(puntos, { variante, evento }): uso genérico, p. ej.
 *    paradas numeradas del mapa (variante 'parada') u objetivos ocultos
 *    de la cámara (variante 'objetivo'). Al tocarlos anuncia `evento`.
 */

export function crearHotspots({ contenedor, bus }) {
  let botones = new Map();

  function crearBoton({ id, x, y, etiqueta, texto, variante, deshabilitado, retraso, evento }) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = `hotspot${variante ? ` hotspot--${variante}` : ''}`;
    boton.style.setProperty('--x', `${x}%`);
    boton.style.setProperty('--y', `${y}%`);
    boton.style.setProperty('--retraso', `${retraso ?? 0}ms`);
    boton.setAttribute('aria-label', etiqueta);
    boton.dataset.punto = id;
    if (deshabilitado) boton.setAttribute('aria-disabled', 'true');

    const punto = document.createElement('span');
    punto.className = 'hotspot__punto';
    punto.setAttribute('aria-hidden', 'true');
    if (texto != null) punto.textContent = texto;

    const rotulo = document.createElement('span');
    rotulo.className = 'hotspot__etiqueta';
    rotulo.setAttribute('aria-hidden', 'true');
    rotulo.textContent = etiqueta;

    boton.append(punto, rotulo);
    boton.addEventListener('click', () => {
      bus.dispatchEvent(new CustomEvent(evento, { detail: { id, deshabilitado: !!deshabilitado } }));
    });
    contenedor.append(boton);
    botones.set(id, boton);
    return boton;
  }

  return {
    montar(escena, elementos) {
      contenedor.replaceChildren();
      botones = new Map();
      escena.elementos.forEach((id, indice) => {
        const el = elementos[id];
        if (!el) return console.warn(`[hotspots] Elemento no encontrado: ${id}`);
        const b = crearBoton({
          id, x: el.hotspot.x, y: el.hotspot.y, etiqueta: el.nombre,
          retraso: indice * 120, evento: 'elemento:seleccionar',
        });
        b.dataset.elemento = id; // compatibilidad con la Etapa 1
        b.setAttribute('aria-label', `Descubrir: ${el.nombre}`);
      });
    },

    montarPuntos(puntos, { variante, evento }) {
      contenedor.replaceChildren();
      botones = new Map();
      puntos.forEach((p, indice) => crearBoton({ ...p, variante, evento, retraso: indice * 120 }));
    },

    /** Resalta el hotspot activo (o ninguno con null). */
    marcarActivo(id) {
      botones.forEach((boton, clave) => boton.classList.toggle('hotspot--activo', clave === id));
    },

    /** Marca varios puntos como "detectados" (cámara). */
    marcarDetectados(ids) {
      botones.forEach((boton, clave) => boton.classList.toggle('hotspot--detectado', ids.includes(clave)));
    },

    boton(id) {
      return botones.get(id) ?? null;
    },
  };
}
