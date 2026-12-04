/**
 * TICKET · Coleccionable que se obtiene al completar una parada
 * ------------------------------------------------------------------
 * Dibuja el ticket (frente y reverso, con giro) y la galería de tickets
 * a partir de data/elementos.js y del progreso guardado. Todo el texto
 * se inserta como texto (sin interpretar HTML).
 */

const nodo = (etiqueta, clase, texto) => {
  const n = document.createElement(etiqueta);
  if (clase) n.className = clase;
  if (texto != null) n.textContent = texto;
  return n;
};

const imagen = (src, clase, alt = '') => {
  const i = document.createElement('img');
  i.src = src;
  i.alt = alt;
  i.className = clase;
  i.decoding = 'async';
  return i;
};

/** Código de barras decorativo, siempre igual para el mismo código. */
function codigoBarras(codigo) {
  const barras = nodo('div', 'ticket__barras');
  barras.setAttribute('aria-hidden', 'true');
  let semilla = [...codigo].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
  for (let i = 0; i < 46; i++) {
    semilla = (semilla * 1103515245 + 12345) >>> 0;
    const b = nodo('span');
    b.style.width = `${1 + (semilla % 3)}px`;
    b.style.marginRight = `${1 + ((semilla >> 3) % 3)}px`;
    barras.append(b);
  }
  return barras;
}

export function crearTicket({ ticket, girar, galeria, contador }) {
  girar.addEventListener('click', () => {
    const volteado = ticket.classList.toggle('ticket--volteado');
    girar.setAttribute('aria-pressed', String(volteado));
    girar.setAttribute('aria-label', volteado ? 'Ver el frente del ticket' : 'Ver el reverso del ticket');
  });

  function cabecera(parada) {
    const c = nodo('header', 'ticket__cabecera');
    c.append(nodo('p', 'ticket__barrio', 'Barrio Concha & Toro'));
    const fila = nodo('div', 'ticket__fila');
    fila.append(nodo('h3', 'ticket__nombre', parada.nombre), nodo('span', 'ticket__numero', parada.ticket.numero));
    c.append(fila);
    return c;
  }

  return {
    /** Muestra el ticket de una parada. */
    mostrar(parada, { visitante = 'Visitante', fecha }) {
      ticket.classList.remove('ticket--volteado');
      girar.setAttribute('aria-pressed', 'false');

      const frente = nodo('div', 'ticket__cara ticket__frente');
      const circulo = nodo('div', 'ticket__circulo');
      circulo.append(imagen(parada.imagenes.circulo, '', `Ilustración del ${parada.nombre}`));
      const estilo = nodo('div', 'ticket__estilo');
      estilo.append(
        nodo('p', 'ticket__etiqueta', 'Estilo encontrado:'),
        nodo('p', 'ticket__valor', parada.ticket.estilo),
        nodo('p', 'ticket__valor', parada.ticket.lugarFecha)
      );
      const pie = nodo('p', 'ticket__visitante');
      pie.append(nodo('span', null, `Visitante: ${visitante}`), nodo('span', null, `Fecha: ${fecha}`));
      frente.append(cabecera(parada), circulo, estilo, pie);

      const reverso = nodo('div', 'ticket__cara ticket__reverso');
      const detalles = nodo('div', 'ticket__estilo');
      detalles.append(nodo('p', 'ticket__etiqueta', 'Detalles encontrados:'));
      parada.misiones.forEach((m) => detalles.append(nodo('p', 'ticket__valor ticket__valor--chico', m.hallazgo.nombre)));
      const piezas = nodo('div', 'ticket__piezas');
      parada.misiones.forEach((m) => piezas.append(imagen(m.ilustracion, 'ticket__pieza', m.hallazgo.nombre)));
      const codigo = nodo('div', 'ticket__codigo');
      codigo.append(codigoBarras(parada.ticket.codigo), nodo('p', null, parada.ticket.codigo));
      reverso.append(cabecera(parada), detalles, piezas, codigo);

      ticket.replaceChildren(frente, reverso);
    },

    /** Dibuja la galería "Mi galería de tickets". */
    galeria(paradas, total, tieneTicket) {
      const obtenidos = paradas.filter((p) => tieneTicket(p.id)).length;
      contador.textContent = `${obtenidos}/ ${total}`;
      const items = [];
      for (let n = 1; n <= total; n++) {
        const p = paradas.find((x) => x.numero === n);
        const ok = p && tieneTicket(p.id);
        const item = nodo(ok ? 'a' : 'div', `galeria__item${ok ? '' : ' galeria__item--bloqueado'}`);
        if (ok) {
          item.href = `#/parada/${p.id}/ticket`;
          item.append(imagen(p.imagenes.circulo, 'galeria__imagen', ''), nodo('span', 'galeria__nombre', p.nombre));
        } else {
          item.append(nodo('span', 'galeria__numero', String(n)), nodo('span', 'galeria__nombre', p?.disponible ? 'Por descubrir' : 'Próximamente'));
        }
        item.prepend(nodo('span', 'galeria__coleccionable', `Coleccionable N° ${n}`));
        items.push(item);
      }
      galeria.replaceChildren(...items);
    },
  };
}
