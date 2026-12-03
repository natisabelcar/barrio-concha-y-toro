/**
 * MAIN · Director de la experiencia
 * ------------------------------------------------------------------
 * Carga los datos, crea cada módulo y los conecta mediante un "bus de
 * eventos" (los módulos no se llaman entre sí directamente):
 *
 *   navigation ──ruta──────────────▶ main ─▶ parallax / hotspots
 *   hotspots ──elemento:seleccionar─▶ main ─▶ navigation (cambia URL)
 *   ficha ─────ficha:cerrar─────────▶ main ─▶ navigation (vuelve)
 *   main al abrir un elemento:  extraction.extraer() → ficha.mostrar()
 *   main al cerrar:             ficha.ocultar() → extraction.devolver()
 */

import { proyecto, escenas, elementos } from './data/elementos.js';
import { crearNavegacion } from './modules/navigation.js';
import { crearParallax } from './modules/parallax.js';
import { crearHotspots } from './modules/hotspots.js';
import { crearExtraccion } from './modules/extraction.js';
import { crearFicha } from './modules/ficha.js';

const $ = (id) => document.getElementById(id);
const bus = new EventTarget();

// ---------- Módulos ----------
const navegacion = crearNavegacion({ bus, escenas, elementos });
const parallax = crearParallax({ lienzo: $('escena-lienzo'), contenedorCapas: $('escena-capas') });
const hotspots = crearHotspots({ contenedor: $('escena-hotspots'), bus });
const extraccion = crearExtraccion({ capa: $('extraccion'), pieza: $('extraccion-pieza'), lienzo: $('escena-lienzo') });
const ficha = crearFicha({ panel: $('ficha'), contenido: $('ficha-contenido'), botonCerrar: $('ficha-cerrar'), bus });

// ---------- Portada (textos desde los datos) ----------
$('portada-lugar').textContent = proyecto.lugar;
$('portada-titulo').textContent = proyecto.titulo;
$('portada-subtitulo').textContent = proyecto.subtitulo;
$('portada-intro').textContent = proyecto.introduccion;
$('portada-comenzar').href = `#/escena/${escenas[0].id}`;

// ---------- Estado ----------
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

function actualizarBarra(ruta) {
  const volver = $('btn-volver');
  volver.hidden = ruta.vista === 'portada';
  volver.setAttribute('aria-label', ruta.elementoId ? 'Cerrar ficha' : 'Volver a la portada');
  const escena = escenas.find((e) => e.id === ruta.escenaId);
  $('barra-escena').textContent = escena ? escena.titulo : '';
}

// ---------- Conexiones del bus ----------
bus.addEventListener('ruta', async ({ detail: { ruta } }) => {
  actualizarBarra(ruta);

  if (ruta.vista === 'portada') {
    turno++;
    elementoAbierto = null;
    ficha.ocultar();
    extraccion.reiniciar();
    hotspots.marcarActivo(null);
    document.body.classList.remove('con-ficha');
    return;
  }

  const escena = escenas.find((e) => e.id === ruta.escenaId);
  await mostrarEscena(escena);

  if (ruta.elementoId) abrirElemento(ruta.elementoId);
  else cerrarElemento();
});

bus.addEventListener('elemento:seleccionar', ({ detail: { id } }) => navegacion.abrirElemento(id));
bus.addEventListener('ficha:cerrar', () => navegacion.cerrarElemento());

$('btn-volver').addEventListener('click', () => {
  if (navegacion.rutaActual()?.elementoId) navegacion.cerrarElemento();
  else navegacion.irAPortada();
});

// Si cambia el tamaño de la pantalla con una ficha abierta, recolocamos la pieza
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
