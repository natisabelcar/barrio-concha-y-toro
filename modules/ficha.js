/**
 * FICHA · Panel de información patrimonial
 * ------------------------------------------------------------------
 * Muestra el contenido de `ficha` de cada elemento (data/elementos.js).
 * En móvil es una hoja que sube desde abajo; en escritorio, un panel
 * lateral. Se cierra con el botón ×, la tecla Esc o el botón Atrás.
 *
 * Al pedir cerrar, anuncia `ficha:cerrar` en el bus: es main.js (vía la
 * navegación) quien decide y llama a ocultar().
 */

export function crearFicha({ panel, contenido, botonCerrar, bus }) {
  let abierta = false;

  const pedirCierre = () => bus.dispatchEvent(new CustomEvent('ficha:cerrar'));

  botonCerrar.addEventListener('click', pedirCierre);
  document.addEventListener('keydown', (evento) => {
    if (abierta && evento.key === 'Escape') pedirCierre();
  });

  /** Construye un nodo con texto seguro (sin interpretar HTML). */
  function nodo(etiqueta, clase, texto) {
    const n = document.createElement(etiqueta);
    if (clase) n.className = clase;
    if (texto != null) n.textContent = texto;
    return n;
  }

  function renderizar(el) {
    const { ficha } = el;
    const partes = [];

    const cabecera = nodo('header', 'ficha__cabecera');
    cabecera.append(nodo('p', 'ficha__categoria', el.categoria));
    const titulo = nodo('h2', 'ficha__nombre', el.nombre);
    titulo.id = 'ficha-nombre';
    cabecera.append(titulo);
    if (el.provisional) cabecera.append(nodo('p', 'ficha__provisional', 'Contenido provisional'));
    partes.push(cabecera);

    if (ficha.resumen) partes.push(nodo('p', 'ficha__resumen', ficha.resumen));
    if (ficha.descripcion) partes.push(nodo('p', 'ficha__descripcion', ficha.descripcion));

    if (ficha.datos?.length) {
      const lista = nodo('dl', 'ficha__datos');
      ficha.datos.forEach(({ etiqueta, valor }) => {
        const fila = nodo('div', 'ficha__dato');
        fila.append(nodo('dt', null, etiqueta), nodo('dd', null, valor));
        lista.append(fila);
      });
      partes.push(lista);
    }

    if (ficha.fuentes?.length) {
      const bloque = nodo('section', 'ficha__fuentes');
      bloque.append(nodo('h3', null, 'Fuentes'));
      const ul = nodo('ul');
      ficha.fuentes.forEach((f) => ul.append(nodo('li', null, f)));
      bloque.append(ul);
      partes.push(bloque);
    }

    contenido.replaceChildren(...partes);
    contenido.scrollTop = 0;
  }

  return {
    mostrar(elemento) {
      renderizar(elemento);
      panel.hidden = false;
      // Forzamos un cuadro para que la transición CSS se ejecute
      requestAnimationFrame(() => panel.classList.add('ficha--abierta'));
      abierta = true;
      contenido.focus({ preventScroll: true });
    },

    ocultar() {
      if (!abierta) return;
      abierta = false;
      panel.classList.remove('ficha--abierta');
      const alTerminar = () => { if (!abierta) panel.hidden = true; };
      panel.addEventListener('transitionend', alTerminar, { once: true });
      setTimeout(alTerminar, 500); // respaldo si no hay transición
    },

    estaAbierta: () => abierta,
  };
}

/* ------------------------------------------------------------------
   FICHA DEL EDIFICIO (recorrido, diseño Figma)
   Llena la pantalla de la parada: foto, historia, estilo, botones de
   misión y avance. `completada(m)` indica si una misión está terminada.
   ------------------------------------------------------------------ */
export function llenarFichaParada(contenedor, parada, { completada, rutaMision, rutaTicket, tieneTicket }) {
  const n = (etiqueta, clase, texto) => {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  };

  const foto = document.createElement('img');
  foto.className = 'parada__foto';
  foto.src = parada.imagenes.foto;
  foto.alt = `Fotografía del ${parada.nombre}`;

  const nombre = n('h1', 'titulo-serif parada__nombre', parada.nombre);
  nombre.id = 'parada-nombre';

  const acciones = n('div', 'parada__misiones');
  const pendiente = parada.misiones.find((m) => !completada(m));
  parada.misiones.forEach((m) => {
    const hecha = completada(m);
    const a = n('a', `boton boton--mayus ${hecha ? 'boton--hecho' : m === pendiente ? 'boton--arcoiris' : 'boton--secundario'}`);
    a.href = rutaMision(m);
    a.textContent = hecha ? `✓ Misión ${m.numero} completada` : m.boton;
    acciones.append(a);
  });
  if (tieneTicket) {
    const t = n('a', 'boton boton--arcoiris boton--mayus', 'Ver mi ticket');
    t.href = rutaTicket;
    acciones.append(t);
  }

  const pasos = n('div', 'pasos');
  pasos.setAttribute('data-pasos', '');

  contenedor.replaceChildren(
    foto,
    nombre,
    n('p', 'parada__texto', parada.ficha.descripcion),
    n('p', 'parada__subtitulo', 'Estilo arquitectónico:'),
    n('p', 'parada__texto', parada.ficha.estilo),
    acciones,
    pasos
  );
}
