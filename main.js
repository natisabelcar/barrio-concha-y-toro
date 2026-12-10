/**
 * MAIN · Director de la experiencia
 * ------------------------------------------------------------------
 * Carga los datos, crea cada módulo y los conecta mediante un "bus de
 * eventos" (los módulos no se llaman entre sí directamente).
 *
 * Flujo del recorrido (preentrega: Teatro Carrera, 2 misiones):
 *   inicio → mapa → ficha del edificio → misión → cámara (simulada)
 *   → extracción del detalle → misión completada (+ visor 3D)
 *   → siguiente misión … → ticket coleccionable → galería
 *
 * El progreso (misiones y tickets) se guarda en el navegador.
 * La escena ilustrada de la Etapa 1 (#/escena/piloto) se conserva.
 */

import { escenas, elementos, recorrido, paradas } from './data/elementos.js';
import { crearNavegacion } from './modules/navigation.js';
import { crearParallax } from './modules/parallax.js';
import { crearHotspots } from './modules/hotspots.js';
import { crearExtraccion } from './modules/extraction.js';
import { crearFicha, llenarFichaParada } from './modules/ficha.js';
import { crearVisor3D } from './modules/visor3d.js';
import { crearCamara } from './modules/camara.js';
import { crearTicket } from './modules/ticket.js';

const $ = (id) => document.getElementById(id);
const bus = new EventTarget();
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ==================================================================
// PROGRESO (se guarda en el navegador)
// ==================================================================
// Única fuente de verdad del avance: misiones completadas y tickets
// obtenidos. Se lee al cargar la página y se guarda en cada cambio.
const CLAVE = 'cyt-progreso-v1';
const PREFIJO_PROGRESO = 'cyt-progreso-'; // incluye versiones antiguas de la clave
const progresoVacio = () => ({ misiones: {}, tickets: {} });
const leerProgreso = () => {
  try { return { ...progresoVacio(), ...JSON.parse(localStorage.getItem(CLAVE)) }; }
  catch { return progresoVacio(); }
};
const progreso = leerProgreso();
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(progreso)); } catch { /* modo privado */ } };
const hayProgreso = () => Object.keys(progreso.misiones).length > 0 || Object.keys(progreso.tickets).length > 0;

/** Reemplaza el avance en memoria SIN cambiar el objeto (todos lo comparten). */
function cargarEnMemoria(nuevo) {
  Object.keys(progreso).forEach((k) => delete progreso[k]);
  Object.assign(progreso, progresoVacio(), nuevo);
}

/**
 * REINICIO: borra SOLO el avance guardado (misiones y tickets), en memoria
 * y en el navegador. No toca modelos, imágenes ni ninguna otra configuración.
 */
function borrarProgreso() {
  cargarEnMemoria(progresoVacio());
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIJO_PROGRESO))
      .forEach((k) => localStorage.removeItem(k));
  } catch { /* modo privado */ }
}

const claveMision = (p, m) => `${p.id}/${m.id}`;
const misionHecha = (p, m) => !!progreso.misiones[claveMision(p, m)];
const paradaCompleta = (p) => p.disponible && p.misiones.every((m) => misionHecha(p, m));
const tieneTicket = (id) => !!progreso.tickets[id];

function completarMision(p, m) {
  progreso.misiones[claveMision(p, m)] ||= new Date().toISOString();
  if (paradaCompleta(p)) progreso.tickets[p.id] ||= new Date().toISOString();
  guardar();
}

const fechaCorta = (iso) => new Date(iso).toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/-/g, '/');
const ORDINALES = ['Primer', 'Segundo', 'Tercer', 'Cuarto', 'Quinto'];

// ==================================================================
// MÓDULOS
// ==================================================================
const navegacion = crearNavegacion({ bus, escenas, elementos, paradas });

// Escena ilustrada (Etapa 1)
const parallax = crearParallax({ lienzo: $('escena-lienzo'), contenedorCapas: $('escena-capas') });
const hotspots = crearHotspots({ contenedor: $('escena-hotspots'), bus });
const ficha = crearFicha({ panel: $('ficha'), contenido: $('ficha-contenido'), botonCerrar: $('ficha-cerrar'), bus });

// Compartidos
const extraccion = crearExtraccion({ capa: $('extraccion'), pieza: $('extraccion-pieza'), lienzo: $('escena-lienzo') });
const visor3d = crearVisor3D({
  bus,
  raiz: $('visor3d'), lienzo: $('visor3d-lienzo'), titulo: $('visor3d-titulo'), medidas: $('visor3d-medidas'),
  selector: $('visor3d-selector'), carga: $('visor3d-carga'), cargaTexto: $('visor3d-carga-texto'),
  error: $('visor3d-error'), pista: $('visor3d-pista'), gesto: $('visor3d-gesto'),
  btnVolver: $('visor3d-volver'), btnRestablecer: $('visor3d-restablecer'),
  btnAcercar: $('visor3d-acercar'), btnAlejar: $('visor3d-alejar'),
});

// Recorrido
const puntosMapa = crearHotspots({ contenedor: $('mapa-puntos'), bus });
const camara = crearCamara({
  bus,
  parallax: crearParallax({ lienzo: $('camara-lienzo'), contenedorCapas: $('camara-capas') }),
  hotspots: crearHotspots({ contenedor: $('camara-objetivos'), bus }),
  visor: $('camara-visor'), mundo: $('camara-mundo'), lienzo: $('camara-lienzo'),
  estado: $('camara-estado'), estadoTexto: $('camara-estado-texto'), boton: $('camara-encontre'),
  mensaje: $('camara-mensaje'), pista: $('camara-pista'), cerrar: $('camara-cerrar'),
});
const ticket = crearTicket({ ticket: $('ticket'), girar: $('ticket-girar'), galeria: $('tickets-galeria'), contador: $('tickets-contador') });

// ==================================================================
// COMPONENTES PEQUEÑOS
// ==================================================================
const paradaPorId = (id) => paradas.find((p) => p.id === id);
const misionDe = (p, id) => p.misiones.find((m) => m.id === id);
const rutaMision = (p, m) => `#/parada/${p.id}/mision/${m.id}`;
const siguientePendiente = (p) => p.misiones.find((m) => !misionHecha(p, m));

/** Barra "Tu recorrido patrimonial" con las 5 paradas. */
function dibujarPasos(contenedor, paradaActual) {
  const n = (t, c, x) => Object.assign(document.createElement(t), { className: c ?? '', textContent: x ?? '' });
  const lista = n('ol', 'pasos__lista');
  for (let i = 1; i <= recorrido.totalParadas; i++) {
    const p = paradas.find((x) => x.numero === i);
    const hecha = p && paradaCompleta(p);
    const li = n('li', `pasos__paso${hecha ? ' pasos__paso--hecho' : ''}${i === paradaActual ? ' pasos__paso--actual' : ''}`, hecha ? '' : String(i));
    li.setAttribute('aria-label', `Parada ${i}${hecha ? ', completada' : ''}${i === paradaActual ? ', usted está aquí' : ''}`);
    lista.append(li);
  }
  contenedor.replaceChildren(n('p', 'pasos__titulo', 'Tu recorrido patrimonial'), lista, n('p', 'pasos__aqui', 'Ud está Aquí'));
  contenedor.style.setProperty('--aqui', String(paradaActual - 1));
}

let avisoEspera;
function avisar(texto) {
  const a = $('aviso');
  a.textContent = texto;
  a.classList.add('aviso-flotante--visible');
  clearTimeout(avisoEspera);
  avisoEspera = setTimeout(() => a.classList.remove('aviso-flotante--visible'), 2400);
}

// ==================================================================
// VISTAS DEL RECORRIDO
// ==================================================================
let paradaResumen = paradas.find((p) => p.disponible);

function vistaMapa() {
  $('mapa-antetitulo').textContent = recorrido.antetitulo;
  $('mapa-titulo').textContent = recorrido.titulo;
  const img = $('mapa-imagen');
  if (!img.getAttribute('src')) {
    img.src = recorrido.mapa.src;
    img.width = recorrido.mapa.ancho;
    img.height = recorrido.mapa.alto;
  }
  puntosMapa.montarPuntos(
    paradas.map((p) => ({
      id: p.id, x: p.mapa.x, y: p.mapa.y, texto: paradaCompleta(p) ? '✓' : p.numero,
      etiqueta: p.disponible ? `Parada ${p.numero}: ${p.nombre}` : `Parada ${p.numero}: próximamente`,
      deshabilitado: !p.disponible,
    })),
    { variante: 'parada', evento: 'mapa:parada' }
  );
  paradas.forEach((p) => puntosMapa.boton(p.id)?.classList.toggle('hotspot--hecho', paradaCompleta(p)));
  puntosMapa.marcarActivo(paradaResumen.id);
  dibujarResumen(paradaResumen);
}

function dibujarResumen(p) {
  const n = (t, c, x) => Object.assign(document.createElement(t), { className: c ?? '', textContent: x ?? '' });
  const circulo = n('div', 'resumen__circulo');
  const img = Object.assign(document.createElement('img'), { src: p.imagenes.circulo, alt: '' });
  circulo.append(img);
  const pasos = n('ol', 'resumen__pasos');
  p.comoLlegar.forEach((t) => pasos.append(n('li', '', t)));
  const boton = n('a', 'boton boton--arcoiris', paradaCompleta(p) ? 'Ver de nuevo' : 'Descubrir');
  boton.href = `#/parada/${p.id}`;
  const cuerpo = n('div', 'resumen__cuerpo');
  cuerpo.append(n('h2', 'titulo-serif resumen__nombre', p.nombre), pasos, boton);
  $('mapa-resumen').replaceChildren(n('span', 'resumen__numero', String(p.numero)), circulo, cuerpo);
}

function vistaParada(p) {
  llenarFichaParada($('parada-contenido'), p, {
    completada: (m) => misionHecha(p, m),
    rutaMision: (m) => (misionHecha(p, m) ? `${rutaMision(p, m)}/encontrado` : rutaMision(p, m)),
    rutaTicket: `#/parada/${p.id}/ticket`,
    tieneTicket: tieneTicket(p.id),
  });
  dibujarPasos($('parada-contenido').querySelector('[data-pasos]'), p.numero);
  // Con avance en esta parada, se ofrece reiniciar para volver a escanear
  if (p.misiones.some((m) => misionHecha(p, m))) {
    const bloque = Object.assign(document.createElement('div'), { className: 'reinicio' });
    bloque.innerHTML = '<button class="boton boton--reiniciar" type="button" data-reiniciar>Reiniciar experiencia</button>'
      + '<p class="reinicio__nota">Para volver a escanear el edificio con la cámara desde el comienzo.</p>';
    $('parada-contenido').append(bloque);
  }
}

function vistaMision(p, m) {
  $('mision-volver').href = `#/parada/${p.id}`;
  $('mision-edificio').textContent = p.nombre;
  $('mision-titulo').textContent = `Misión ${m.numero}`;
  $('mision-instruccion').textContent = m.instruccion;
  $('mision-aviso').textContent = m.aviso;
  const img = $('mision-ilustracion');
  img.src = m.ilustracion;
  img.alt = `Lo que debes buscar: ${m.hallazgo.nombre}`;
}

function vistaCamara(p, m) {
  $('camara-mision').textContent = `Misión ${m.numero} · ${p.nombre}`;
  $('camara-instruccion').textContent = m.instruccion;
  camara.abrir(p, m);
}

function vistaEncontrado(p, m, ruta) {
  const hechas = p.misiones.filter((x) => misionHecha(p, x)).length;
  const img = $('encontrado-imagen');
  img.src = m.hallazgo.imagen;
  img.alt = m.hallazgo.nombre;
  $('encontrado-edificio').textContent = p.nombre;
  $('encontrado-titulo').textContent = `¡Misión ${m.numero} de ${p.misiones.length} completada!`;
  $('encontrado-barra').style.width = `${(hechas / p.misiones.length) * 100}%`;
  $('encontrado-dato').textContent = m.hallazgo.datoCurioso;
  $('encontrado-3d').hidden = !m.modelos?.length;

  const seguir = $('encontrado-seguir');
  const siguiente = siguientePendiente(p);
  if (siguiente) {
    seguir.href = rutaMision(p, siguiente);
    seguir.textContent = 'Siguiente misión';
  } else {
    seguir.href = `#/parada/${p.id}/ticket`;
    seguir.textContent = tieneTicket(p.id) ? 'Ver mi ticket' : 'Obtener mi ticket';
  }
  dibujarPasos($('vista-encontrado').querySelector('[data-pasos]'), p.numero);

  if (ruta.modo === '3d' && m.modelos?.length) visor3d.abrir(m.modelos, ruta.modeloId);
  else visor3d.cerrar();
}

function vistaTicket(p) {
  $('ticket-subtitulo').textContent = `¡Ya tienes tu ${ORDINALES[p.ticket.coleccionable - 1] ?? ''} Ticket de Colección!`.replace('  ', ' ');
  ticket.mostrar(p, { visitante: 'Visitante', fecha: fechaCorta(progreso.tickets[p.id]) });
}

function actualizarTabs(ruta) {
  const grupo = { portada: 'inicio', mapa: 'mapa', parada: 'mapa', mision: 'camara', camara: 'camara', encontrado: 'camara', ticket: 'tickets', tickets: 'tickets' }[ruta.vista];
  document.querySelectorAll('.tabs__item').forEach((t) => {
    const activo = t.dataset.tab === grupo;
    t.classList.toggle('tabs__item--activo', activo);
    if (activo) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
  });
  // La pestaña Cámara lleva a la próxima misión pendiente
  const p = paradas.find((x) => x.disponible && !paradaCompleta(x)) ?? paradas.find((x) => x.disponible);
  const m = siguientePendiente(p);
  $('tab-camara').href = m ? rutaMision(p, m) : `${rutaMision(p, p.misiones.at(-1))}/encontrado`;
  document.body.classList.toggle('con-barra-tabs', !!document.querySelector(`section[data-vista="${ruta.vista}"].con-tabs`));
}

// ==================================================================
// EXTRACCIÓN AL ENCONTRAR (momento principal)
// ==================================================================
let enExtraccion = false;
bus.addEventListener('camara:encontrado', async ({ detail: { objetivos } }) => {
  const r = navegacion.rutaActual();
  const p = paradaPorId(r.paradaId);
  const m = misionDe(p, r.misionId);
  enExtraccion = true;
  completarMision(p, m);

  const rotulo = $('extraccion-rotulo');
  rotulo.textContent = objetivos.length > 1 ? '¡Los encontraste!' : '¡Lo encontraste!';
  await extraccion.extraer(
    { nombre: m.hallazgo.nombre, recortes: objetivos.map((o) => o.recorte) },
    { lienzo: $('camara-lienzo'), zona: 'centro', escalaMax: 1.35 }
  );
  $('extraccion').classList.add('extraccion--celebra');
  await esperar(sinMovimiento() ? 300 : 1100);

  // Pasamos a "misión completada" sin dejar la cámara en el historial
  navegacion.reemplazar(`${rutaMision(p, m)}/encontrado`);
  $('extraccion').classList.add('extraccion--saliendo');
  await esperar(450);
  extraccion.reiniciar();
  $('extraccion').classList.remove('extraccion--celebra', 'extraccion--saliendo');
  enExtraccion = false;
});

// ==================================================================
// REINICIAR EXPERIENCIA
// ==================================================================
const dialogoReinicio = $('dialogo-reinicio');

function pedirReinicio() {
  if (typeof dialogoReinicio.showModal === 'function') {
    dialogoReinicio.returnValue = ''; // Esc o tocar afuera nunca reinician
    dialogoReinicio.showModal();
  }
  else if (window.confirm('¿Quieres comenzar nuevamente? Se reiniciará tu progreso y podrás descubrir otra vez todos los elementos del recorrido.')) reiniciarExperiencia();
}

function reiniciarExperiencia() {
  borrarProgreso();
  // Estado de la interfaz que depende del avance
  camara.cerrar();
  visor3d.cerrar();
  extraccion.reiniciar();
  $('extraccion').classList.remove('extraccion--celebra', 'extraccion--saliendo');
  enExtraccion = false;
  paradaResumen = paradas.find((p) => p.disponible);
  $('ticket').classList.remove('ticket--volteado');
  // Volvemos al inicio sin dejar en el historial las pantallas anteriores
  navegacion.reemplazar('#/');
  avisar('Tu recorrido se reinició. ¡Descúbrelo otra vez!');
}

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-reiniciar]')) pedirReinicio();
});
// El botón "Sí, reiniciar" actúa directamente (no depende de cómo cada
// navegador informa el valor de cierre del diálogo; p. ej., Safari en iPhone).
dialogoReinicio.querySelector('button[value="reiniciar"]').addEventListener('click', (e) => {
  e.preventDefault();
  dialogoReinicio.close('cancelar');
  reiniciarExperiencia();
});
// Tocar fuera de la tarjeta cierra el diálogo sin reiniciar
dialogoReinicio.addEventListener('click', (e) => {
  if (e.target === dialogoReinicio) dialogoReinicio.close('cancelar');
});

// Si el avance cambia en otra pestaña (p. ej., se reinició allí), esta pestaña
// lo adopta: así ninguna pestaña vuelve a guardar datos antiguos.
window.addEventListener('storage', (e) => {
  if (e.key !== CLAVE && e.key !== null) return;
  cargarEnMemoria(leerProgreso());
  const r = navegacion.rutaActual();
  if (r) navegacion.reemplazar(location.hash || '#/');
});

bus.addEventListener('camara:cerrar', () => {
  const r = navegacion.rutaActual();
  navegacion.reemplazar(`#/parada/${r.paradaId}/mision/${r.misionId}`);
});

bus.addEventListener('mapa:parada', ({ detail: { id, deshabilitado } }) => {
  if (deshabilitado) return avisar('Esta parada estará disponible próximamente.');
  paradaResumen = paradaPorId(id);
  puntosMapa.marcarActivo(id);
  dibujarResumen(paradaResumen);
  $('mapa-resumen').scrollIntoView({ behavior: sinMovimiento() ? 'auto' : 'smooth', block: 'nearest' });
});

$('mision-activar').addEventListener('click', () => {
  const r = navegacion.rutaActual();
  navegacion.ir(`#/parada/${r.paradaId}/mision/${r.misionId}/camara`);
});

$('encontrado-3d').addEventListener('click', () => navegacion.abrir3D());
bus.addEventListener('visor3d:volver', () => navegacion.cerrar3D());
bus.addEventListener('visor3d:modelo', ({ detail: { id } }) => navegacion.cambiarModelo3D(id));

// ==================================================================
// ESCENA ILUSTRADA (Etapa 1, se conserva sin cambios de comportamiento)
// ==================================================================
let escenaMontada = null;
let elementoAbierto = null;
let turno = 0; // evita que animaciones antiguas pisen a las nuevas

async function mostrarEscena(escena) {
  if (escenaMontada === escena.id) return;
  escenaMontada = escena.id;
  $('escena-titulo').textContent = escena.titulo;
  $('escena-subtitulo').textContent = escena.subtitulo ?? '';
  hotspots.montar(escena, elementos);
  await parallax.montar(escena);
}

async function abrirElemento(id) {
  if (elementoAbierto === id) return;
  const miTurno = ++turno;
  if (elementoAbierto) await cerrarElemento({ conservarTurno: true });
  if (miTurno !== turno) return;
  elementoAbierto = id;
  const el = elementos[id];
  hotspots.marcarActivo(id);
  document.body.classList.add('con-ficha');
  await extraccion.extraer(el);
  if (miTurno !== turno) return;
  ficha.mostrar(el);
}

async function cerrarElemento({ conservarTurno = false } = {}) {
  if (!elementoAbierto) return;
  if (!conservarTurno) turno++;
  const id = elementoAbierto;
  elementoAbierto = null;
  ficha.ocultar();
  hotspots.marcarActivo(null);
  document.body.classList.remove('con-ficha');
  await extraccion.devolver();
  hotspots.boton(id)?.focus({ preventScroll: true });
}

function salirDeEscena() {
  if (!elementoAbierto) return;
  turno++;
  elementoAbierto = null;
  ficha.ocultar();
  if (!enExtraccion) extraccion.reiniciar();
  hotspots.marcarActivo(null);
  document.body.classList.remove('con-ficha');
}

function actualizarBarra(ruta) {
  const volver = $('btn-volver');
  volver.hidden = ruta.vista !== 'escena';
  volver.setAttribute('aria-label', ruta.elementoId ? 'Cerrar ficha' : 'Volver al inicio');
  const escena = escenas.find((e) => e.id === ruta.escenaId);
  $('barra-escena').textContent = escena ? escena.titulo : '';
}

bus.addEventListener('elemento:seleccionar', ({ detail: { id } }) => navegacion.abrirElemento(id));
bus.addEventListener('ficha:cerrar', () => navegacion.cerrarElemento());
$('btn-volver').addEventListener('click', () => {
  if (navegacion.rutaActual()?.elementoId) navegacion.cerrarElemento();
  else navegacion.irAPortada();
});

// ==================================================================
// RUTAS
// ==================================================================
bus.addEventListener('ruta', async ({ detail: { ruta, anterior } }) => {
  actualizarBarra(ruta);
  actualizarTabs(ruta);
  if (anterior?.vista !== ruta.vista) window.scrollTo(0, 0);

  // Limpieza al salir de cada vista
  if (ruta.vista !== 'camara' && camara.estaAbierta()) camara.cerrar();
  if (ruta.modo !== '3d') visor3d.cerrar();
  if (ruta.vista !== 'escena') salirDeEscena();

  const p = ruta.paradaId && paradaPorId(ruta.paradaId);
  const m = p && ruta.misionId && misionDe(p, ruta.misionId);

  switch (ruta.vista) {
    case 'mapa': return vistaMapa();
    case 'parada': return vistaParada(p);
    case 'mision': return vistaMision(p, m);
    case 'camara': return vistaCamara(p, m);
    case 'encontrado':
      // Solo se ve "completada" si de verdad se completó
      if (!misionHecha(p, m)) return navegacion.reemplazar(rutaMision(p, m));
      return vistaEncontrado(p, m, ruta);
    case 'ticket':
      if (!tieneTicket(p.id)) return navegacion.reemplazar(`#/parada/${p.id}`);
      return vistaTicket(p);
    case 'tickets':
      $('tickets-reinicio').hidden = !hayProgreso();
      return ticket.galeria(paradas, recorrido.totalParadas, tieneTicket);
    case 'escena': {
      await mostrarEscena(escenas.find((e) => e.id === ruta.escenaId));
      if (ruta.elementoId) abrirElemento(ruta.elementoId);
      else cerrarElemento();
      return undefined;
    }
    default: return undefined;
  }
});

// Si cambia el tamaño con una ficha de la escena abierta, recolocamos la pieza
let esperaResize;
window.addEventListener('resize', () => {
  clearTimeout(esperaResize);
  esperaResize = setTimeout(() => {
    if (!elementoAbierto) return;
    extraccion.reiniciar();
    extraccion.extraer(elementos[elementoAbierto]);
  }, 200);
});

// ---------- Arranque ----------
navegacion.iniciar();
