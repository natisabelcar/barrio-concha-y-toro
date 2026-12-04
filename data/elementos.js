/**
 * CONTENIDO PATRIMONIAL — Barrio Concha y Toro
 * ------------------------------------------------------------------
 * Este archivo contiene SOLO datos (nada de lógica). Para agregar o
 * corregir información no es necesario tocar el resto del código.
 *
 * Coordenadas: todas se expresan en PORCENTAJE (%) respecto de la
 * ilustración completa de la escena (0,0 = esquina superior izquierda).
 * Así se adaptan a cualquier tamaño de pantalla.
 *
 * ⚠ ETAPA 1: los textos e imágenes son PROVISIONALES (marcados con
 *   `provisional: true`). Deben reemplazarse por contenido verificado.
 */

export const proyecto = {
  titulo: 'Barrio Concha y Toro',
  subtitulo: 'Una exploración ilustrada de su arquitectura',
  lugar: 'Santiago de Chile',
  introduccion:
    'Recorre las fachadas del barrio, descubre sus detalles y extrae cada elemento para conocer su historia. [Texto provisional]',
};

/**
 * ESCENAS: cada escena es una ilustración compuesta por capas PNG
 * transparentes. `profundidad` indica cuánto se moverá la capa en el
 * efecto 2.5D (0 = fija/lejana, 1 = muy cercana). Se usará en la Etapa 5.
 */
export const escenas = [
  {
    id: 'piloto',
    titulo: 'Escena piloto',
    subtitulo: 'Fachada de esquina [provisional]',
    // Proporción de la ilustración original (ancho / alto): 1200 × 2000 px
    proporcion: { ancho: 1200, alto: 2000 },
    capas: [
      { id: 'fondo', src: 'images/escenas/piloto/fondo.png', profundidad: 0.1 },
      { id: 'medio', src: 'images/escenas/piloto/medio.png', profundidad: 0.4 },
      { id: 'frente', src: 'images/escenas/piloto/frente.png', profundidad: 0.9 },
    ],
    // Capa sobre la que están dibujados los elementos extraíbles
    capaElementos: 'medio',
    elementos: ['mirador', 'balcon', 'puerta'],
    provisional: true,
  },
];

/**
 * ELEMENTOS: piezas arquitectónicas destacadas.
 * - hotspot: punto interactivo (%).
 * - recorte: imagen PNG aislada del elemento y su posición exacta
 *   (%) dentro de la escena; se usa para la animación de extracción.
 * - ficha: contenido del panel informativo.
 * - modelo3d (opcional): archivo .glb para la vista de análisis 3D.
 */
export const elementos = {
  mirador: {
    id: 'mirador',
    escena: 'piloto',
    nombre: 'Mirador de esquina',
    categoria: 'Remate',
    hotspot: { x: 66.7, y: 22 },
    recorte: {
      src: 'images/elementos/mirador.png',
      x: 57.5, y: 14, ancho: 18.33, alto: 22,
    },
    ficha: {
      resumen: 'Torreón que corona la esquina y marca el encuentro de dos calles.',
      descripcion:
        'Texto provisional. Aquí irá la descripción patrimonial del mirador: su función urbana, materialidad, origen y relación con el resto del conjunto.',
      datos: [
        { etiqueta: 'Época', valor: '[por confirmar]' },
        { etiqueta: 'Autoría', valor: '[por confirmar]' },
        { etiqueta: 'Materialidad', valor: '[por confirmar]' },
      ],
      fuentes: ['[Fuente por agregar]'],
    },
    provisional: true,
  },

  balcon: {
    id: 'balcon',
    escena: 'piloto',
    nombre: 'Balcón de fierro forjado',
    categoria: 'Ornamento',
    hotspot: { x: 41.7, y: 54 },
    recorte: {
      src: 'images/elementos/balcon.png',
      x: 30.42, y: 48.75, ancho: 22.5, alto: 10,
    },
    ficha: {
      resumen: 'Baranda ornamental que articula la fachada con la calle.',
      descripcion:
        'Texto provisional. Aquí irá la descripción del balcón: diseño de la herrería, técnica de fabricación y su valor dentro de la composición de la fachada.',
      datos: [
        { etiqueta: 'Época', valor: '[por confirmar]' },
        { etiqueta: 'Técnica', valor: '[por confirmar]' },
      ],
      fuentes: ['[Fuente por agregar]'],
    },
    provisional: true,
  },

  puerta: {
    id: 'puerta',
    escena: 'piloto',
    nombre: 'Portal de acceso',
    categoria: 'Acceso',
    hotspot: { x: 41.7, y: 77 },
    recorte: {
      src: 'images/elementos/puerta.png',
      x: 34.58, y: 71, ancho: 14.17, alto: 17,
    },
    // Modelo 3D para la vista de análisis (opcional: solo los elementos
    // que lo tengan muestran el botón "Analizar en 3D").
    modelo3d: {
      src: 'models/Porton_arco.glb',
      titulo: 'Portón en arco',
      // Medidas reales del modelo, en metros (se muestran como referencia).
      dimensiones: { ancho: 3.16, alto: 3.83, fondo: 0.96 },
      // Reservado para una etapa futura de realidad aumentada (cámara real).
      ar: null,
    },
    ficha: {
      resumen: 'Acceso en arco con puerta de madera de doble hoja.',
      descripcion:
        'Texto provisional. Aquí irá la descripción del portal: tipología, carpintería, detalles ornamentales y su rol en la vida del barrio.',
      datos: [
        { etiqueta: 'Época', valor: '[por confirmar]' },
        { etiqueta: 'Materialidad', valor: '[por confirmar]' },
      ],
      fuentes: ['[Fuente por agregar]'],
    },
    provisional: true,
  },
};
