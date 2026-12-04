/**
 * NAVEGACIÓN
 * ------------------------------------------------------------------
 * Traduce la dirección (URL) en "qué se está viendo". Usa el símbolo #
 * para que funcione en GitHub Pages sin configuración de servidor y para
 * que los botones Atrás/Adelante del navegador funcionen.
 *
 * Recorrido patrimonial (diseño Figma):
 *   #/                                         → inicio
 *   #/mapa                                     → mapa "Mi Recorrido"
 *   #/parada/teatro-carrera                    → ficha del edificio
 *   #/parada/teatro-carrera/mision/mascarones  → misión
 *   #/parada/teatro-carrera/mision/mascarones/camara      → cámara
 *   #/parada/teatro-carrera/mision/mascarones/encontrado  → misión completada
 *   #/parada/teatro-carrera/mision/mascarones/3d          → visor 3D
 *   #/parada/teatro-carrera/ticket             → ticket coleccionable
 *   #/tickets                                  → galería de tickets
 *
 * Escena ilustrada de la Etapa 1 (se conserva):
 *   #/escena/piloto[/<elemento>]
 *
 * Cada cambio se anuncia con el evento `ruta` en el bus de eventos.
 */

export function crearNavegacion({ bus, escenas, elementos, paradas }) {
  let actual = null;

  const parada = (id) => paradas.find((p) => p.id === id && p.disponible);
  const portada = () => ({ vista: 'portada' });

  function leerRuta() {
    const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
    const [seccion] = p;

    if (!seccion) return portada();
    if (seccion === 'mapa') return { vista: 'mapa' };
    if (seccion === 'tickets') return { vista: 'tickets' };

    if (seccion === 'parada') {
      const pa = parada(p[1]);
      if (!pa) return { vista: 'mapa' };
      if (p[2] === 'ticket') return { vista: 'ticket', paradaId: pa.id };
      if (p[2] === 'mision') {
        const mi = pa.misiones.find((m) => m.id === p[3]);
        if (!mi) return { vista: 'parada', paradaId: pa.id };
        const paso = p[4];
        if (paso === 'camara') return { vista: 'camara', paradaId: pa.id, misionId: mi.id };
        if (paso === 'encontrado') return { vista: 'encontrado', paradaId: pa.id, misionId: mi.id };
        if (paso === '3d') return { vista: 'encontrado', paradaId: pa.id, misionId: mi.id, modo: '3d', modeloId: p[5] ?? null };
        return { vista: 'mision', paradaId: pa.id, misionId: mi.id };
      }
      return { vista: 'parada', paradaId: pa.id };
    }

    if (seccion === 'escena' && escenas.some((e) => e.id === p[1])) {
      const el = p[2] && elementos[p[2]]?.escena === p[1] ? p[2] : null;
      return { vista: 'escena', escenaId: p[1], elementoId: el };
    }
    return portada();
  }

  /** ¿La ruta `b` es una "capa" abierta encima de `a` (ficha, visor 3D)? */
  function esCapaSobre(a, b) {
    if (!a || !b) return false;
    if (a.vista === 'escena' && b.vista === 'escena' && a.escenaId === b.escenaId) {
      return !a.elementoId && !!b.elementoId;
    }
    return a.vista === 'encontrado' && b.vista === 'encontrado' && a.misionId === b.misionId && !a.modo && b.modo === '3d';
  }

  function aplicar() {
    const anterior = actual;
    actual = leerRuta();

    document.querySelectorAll('section[data-vista]').forEach((seccion) => {
      seccion.hidden = seccion.dataset.vista !== actual.vista;
    });
    document.body.dataset.vista = actual.vista;

    // Si una capa se abrió desde la vista de abajo, lo anotamos en el
    // historial para que "cerrar/volver" equivalga a retroceder.
    if (esCapaSobre(anterior, actual)) history.replaceState({ desdeAbajo: true }, '');

    bus.dispatchEvent(new CustomEvent('ruta', { detail: { ruta: actual, anterior } }));
  }

  /** Cierra una capa: retrocede si se abrió desde abajo; si no, reemplaza. */
  function cerrarCapa(destino) {
    if (history.state?.desdeAbajo) {
      history.back();
    } else {
      history.replaceState(null, '', destino);
      aplicar();
    }
  }

  const base = (r) => `#/parada/${r.paradaId}/mision/${r.misionId}`;

  return {
    iniciar() {
      window.addEventListener('hashchange', aplicar);
      aplicar();
    },

    rutaActual: () => actual,

    ir(hash) {
      location.hash = hash;
    },

    /** Cambia de dirección SIN dejar la anterior en el historial. */
    reemplazar(hash) {
      history.replaceState(null, '', hash);
      aplicar();
    },

    irAPortada() {
      location.hash = '#/';
    },

    // ----- Escena ilustrada (Etapa 1) -----
    abrirElemento(id) {
      const el = elementos[id];
      if (el) location.hash = `#/escena/${el.escena}/${id}`;
    },
    cerrarElemento() {
      if (!actual?.elementoId) return;
      cerrarCapa(`#/escena/${actual.escenaId}`);
    },

    // ----- Recorrido -----
    abrir3D(modeloId) {
      if (actual?.vista === 'encontrado') location.hash = `${base(actual)}/3d${modeloId ? `/${modeloId}` : ''}`;
    },
    /** Cambia el modelo del visor sin sumar entradas al historial. */
    cambiarModelo3D(modeloId) {
      if (actual?.modo === '3d') history.replaceState(history.state, '', `${base(actual)}/3d/${modeloId}`);
      actual = { ...actual, modeloId };
    },
    cerrar3D() {
      if (actual?.modo === '3d') cerrarCapa(`${base(actual)}/encontrado`);
    },
  };
}
