/**
 * CÁMARA · Búsqueda del detalle en la fachada (SIMULADA)
 * ------------------------------------------------------------------
 * Para la preentrega, la "imagen de cámara" es la ilustración frontal
 * del edificio. El usuario la recorre arrastrando el dedo (como si
 * moviera el teléfono); cuando los objetivos de la misión quedan en el
 * centro del visor se "detectan" (reconocimiento simulado) y puede
 * confirmar con "¡Ya lo encontré!" o tocando el detalle.
 *
 * Anuncia en el bus:
 *   camara:encontrado  { objetivos }   → main.js lanza la extracción
 *   camara:cerrar                       → volver a la misión
 *
 * Entrega final: `fuente: 'real'` reemplazará la ilustración por el
 * video de getUserMedia y la detección por un reconocedor de imágenes;
 * el resto del flujo (eventos, extracción, misión completada) no cambia.
 */

const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function crearCamara({ bus, parallax, hotspots, visor, mundo, lienzo, estado, estadoTexto, boton, mensaje, pista, cerrar }) {
  let sesion = null; // { parada, mision, zoom, pan, tam, detectado, raf }

  cerrar.addEventListener('click', () => bus.dispatchEvent(new CustomEvent('camara:cerrar')));

  boton.addEventListener('click', () => {
    if (!sesion) return;
    if (sesion.detectado) return encontrar();
    // Aún no está en cuadro: orientamos al usuario sin resolver por él
    const { dx, dy } = direccionAlObjetivo();
    const hacia = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'la derecha' : 'la izquierda') : (dy > 0 ? 'abajo' : 'arriba');
    mostrarMensaje(`Aún no… mueve la cámara hacia ${hacia}.`);
  });

  bus.addEventListener('camara:objetivo', ({ detail }) => {
    if (sesion && !detail.deshabilitado) encontrar();
  });

  function mostrarMensaje(texto) {
    mensaje.textContent = texto;
    mensaje.classList.remove('camara__mensaje--visible');
    void mensaje.offsetWidth; // reinicia la animación
    mensaje.classList.add('camara__mensaje--visible');
  }

  // ---------- Geometría ----------
  function medir() {
    const v = visor.getBoundingClientRect();
    const { ancho, alto } = sesion.parada.imagenes.fachada;
    const ar = ancho / alto;
    const objs = sesion.mision.objetivos;
    // Encuadre automático: el grupo de objetivos debe caber holgado en el visor
    const xs = objs.flatMap((o) => [o.recorte.x, o.recorte.x + o.recorte.ancho]);
    const spanX = (Math.max(...xs) - Math.min(...xs)) / 100;
    const zoomCubrir = Math.max(1, v.width / (v.height * ar));
    const zoomGrupo = (0.72 * v.width) / (spanX * v.height * ar);
    const zoom = Math.max(zoomCubrir, Math.min(zoomGrupo, 1.6));
    const h = v.height * zoom;
    sesion.v = v;
    sesion.tam = { ancho: h * ar, alto: h };
    lienzo.style.width = `${sesion.tam.ancho}px`;
    lienzo.style.height = `${sesion.tam.alto}px`;
  }

  function limitar(pan) {
    const { v, tam } = sesion;
    return {
      x: Math.min(0, Math.max(v.width - tam.ancho, pan.x)),
      y: Math.min(0, Math.max(v.height - tam.alto, pan.y)),
    };
  }

  /** Coloca el centro del visor sobre un punto (en % de la imagen). */
  function centrarEn(px, py) {
    const { v, tam } = sesion;
    sesion.pan = limitar({ x: v.width / 2 - (px / 100) * tam.ancho, y: v.height / 2 - (py / 100) * tam.alto });
    aplicarPan();
  }

  function aplicarPan() {
    mundo.style.transform = `translate3d(${sesion.pan.x}px, ${sesion.pan.y}px, 0)`;
  }

  function centroObjetivos() {
    const ps = sesion.mision.objetivos.map((o) => o.punto);
    return { x: ps.reduce((s, p) => s + p.x, 0) / ps.length, y: ps.reduce((s, p) => s + p.y, 0) / ps.length };
  }

  /** Distancia (en px) del centro del visor al centro de los objetivos. */
  function direccionAlObjetivo() {
    const { v, tam, pan } = sesion;
    const c = centroObjetivos();
    return { dx: pan.x + (c.x / 100) * tam.ancho - v.width / 2, dy: pan.y + (c.y / 100) * tam.alto - v.height / 2 };
  }

  // ---------- Detección simulada ----------
  function comprobar() {
    if (!sesion || sesion.detectado) return;
    const { v, tam, pan } = sesion;
    const { dx, dy } = direccionAlObjetivo();
    const centrado = Math.abs(dx) < v.width * 0.22 && Math.abs(dy) < v.height * 0.2;
    const todosVisibles = sesion.mision.objetivos.every((o) => {
      const x = pan.x + (o.punto.x / 100) * tam.ancho;
      const y = pan.y + (o.punto.y / 100) * tam.alto;
      return x > v.width * 0.06 && x < v.width * 0.94 && y > v.height * 0.12 && y < v.height * 0.8;
    });
    if (centrado && todosVisibles) detectar();
  }

  function detectar() {
    sesion.detectado = true;
    hotspots.marcarDetectados(sesion.mision.objetivos.map((o) => o.id));
    estado.classList.add('camara__estado--detectado');
    estadoTexto.textContent = '¡Detectado!';
    boton.classList.add('boton--latido');
    pista.hidden = true;
    navigator.vibrate?.(40);
  }

  function encontrar() {
    if (!sesion || sesion.encontrado) return;
    sesion.encontrado = true;
    parallax.desactivar(); // la pieza debe salir exactamente de su lugar
    bus.dispatchEvent(new CustomEvent('camara:encontrado', { detail: { objetivos: sesion.mision.objetivos } }));
  }

  // ---------- Arrastre (mover la "cámara") ----------
  let arrastre = null;
  visor.addEventListener('pointerdown', (e) => {
    if (!sesion || e.target.closest('button')) return;
    arrastre = { id: e.pointerId, x: e.clientX, y: e.clientY, pan: { ...sesion.pan } };
    visor.setPointerCapture(e.pointerId);
    pista.classList.add('camara__pista--oculta');
  });
  visor.addEventListener('pointermove', (e) => {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    sesion.pan = limitar({ x: arrastre.pan.x + (e.clientX - arrastre.x), y: arrastre.pan.y + (e.clientY - arrastre.y) });
    aplicarPan();
    comprobar();
  });
  const soltar = (e) => { if (arrastre && e.pointerId === arrastre.id) arrastre = null; };
  visor.addEventListener('pointerup', soltar);
  visor.addEventListener('pointercancel', soltar);

  window.addEventListener('resize', () => {
    if (!sesion) return;
    const c = { x: ((sesion.v.width / 2 - sesion.pan.x) / sesion.tam.ancho) * 100, y: ((sesion.v.height / 2 - sesion.pan.y) / sesion.tam.alto) * 100 };
    medir();
    centrarEn(c.x, c.y);
    comprobar();
  });

  return {
    fuente: 'simulada',

    async abrir(parada, mision) {
      sesion = { parada, mision, pan: { x: 0, y: 0 }, detectado: false, encontrado: false };
      estado.classList.remove('camara__estado--detectado');
      estadoTexto.textContent = 'Buscando…';
      boton.classList.remove('boton--latido');
      mensaje.classList.remove('camara__mensaje--visible');
      pista.hidden = false;
      pista.classList.remove('camara__pista--oculta');

      const f = parada.imagenes.fachada;
      await parallax.montar({ proporcion: { ancho: f.ancho, alto: f.alto }, capas: [{ id: 'fachada', src: f.src, profundidad: 0.5 }] });
      hotspots.montarPuntos(
        mision.objetivos.map((o) => ({ id: o.id, x: o.punto.x, y: o.punto.y, etiqueta: o.nombre })),
        { variante: 'objetivo', evento: 'camara:objetivo' }
      );
      medir();
      // Empieza lejos del objetivo (arriba de la fachada), para que haya que buscar
      const c = centroObjetivos();
      centrarEn(c.x < 50 ? 62 : 38, 6);
      parallax.activar({ amplitud: sinMovimiento() ? 0 : 5, puntero: 0 });
      comprobar();
    },

    cerrar() {
      parallax.desactivar();
      sesion = null;
      arrastre = null;
    },

    estaAbierta: () => !!sesion,
  };
}
