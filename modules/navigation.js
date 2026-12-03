/**
 * NAVEGACIÓN
 * ------------------------------------------------------------------
 * Traduce la dirección (URL) en "qué se está viendo". Usa el símbolo #
 * para que funcione en GitHub Pages sin configuración de servidor y para
 * que los botones Atrás/Adelante del navegador funcionen.
 *
 *   #/                         → portada
 *   #/escena/piloto            → escena ilustrada
 *   #/escena/piloto/mirador    → escena con la ficha del elemento abierta
 *
 * Cada cambio se anuncia con el evento `ruta` en el bus de eventos.
 */

export function crearNavegacion({ bus, escenas, elementos }) {
  let actual = null;

  function leerRuta() {
    const partes = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const [seccion, escenaId, elementoId] = partes;

    if (seccion === 'escena' && escenas.some((e) => e.id === escenaId)) {
      const elementoValido =
        elementoId && elementos[elementoId] && elementos[elementoId].escena === escenaId;
      return { vista: 'escena', escenaId, elementoId: elementoValido ? elementoId : null };
    }
    return { vista: 'portada', escenaId: null, elementoId: null };
  }

  function aplicar() {
    const anterior = actual;
    actual = leerRuta();

    // Muestra solo la vista correspondiente
    document.querySelectorAll('section[data-vista]').forEach((seccion) => {
      seccion.hidden = seccion.dataset.vista !== actual.vista;
    });
    document.body.dataset.vista = actual.vista;

    // Si la ficha se abrió desde la propia escena, lo anotamos en el
    // historial para que "cerrar" equivalga a retroceder.
    const abiertaDesdeEscena =
      anterior?.vista === 'escena' &&
      anterior.escenaId === actual.escenaId &&
      !anterior.elementoId &&
      actual.elementoId;
    if (abiertaDesdeEscena) history.replaceState({ desdeEscena: true }, '');

    bus.dispatchEvent(new CustomEvent('ruta', { detail: { ruta: actual, anterior } }));
  }

  return {
    iniciar() {
      window.addEventListener('hashchange', aplicar);
      aplicar();
    },

    rutaActual: () => actual,

    /** Abre la ficha de un elemento (crea una entrada en el historial). */
    abrirElemento(id) {
      const el = elementos[id];
      if (el) location.hash = `#/escena/${el.escena}/${id}`;
    },

    /**
     * Cierra la ficha. Si se abrió desde la escena, retrocede en el
     * historial (así "Atrás" no vuelve a abrirla); si se entró por un
     * enlace directo, reemplaza la dirección.
     */
    cerrarElemento() {
      if (!actual?.elementoId) return;
      const destino = `#/escena/${actual.escenaId}`;
      if (history.state?.desdeEscena) {
        history.back();
      } else {
        history.replaceState(null, '', destino);
        aplicar();
      }
    },

    irAPortada() {
      location.hash = '#/';
    },
  };
}
