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

/* ==================================================================
   RECORRIDO PATRIMONIAL (alineado con el diseño de Figma)
   ------------------------------------------------------------------
   Preentrega: experiencia piloto completa de UNA parada (Teatro
   Carrera, con dos misiones). Las paradas 2 a 5 aparecen en el mapa
   como "Próximamente". Para agregar un edificio en la entrega final
   basta con completar su objeto en `paradas` (misma estructura que
   el Teatro Carrera) y marcarlo `disponible: true`.

   Coordenadas en % (0,0 = esquina superior izquierda de la imagen).
   ================================================================== */

export const recorrido = {
  antetitulo: 'Ruta Patrimonial',
  titulo: 'Mi Recorrido',
  totalParadas: 5,
  mapa: { src: 'images/mapa/mapa-recorrido.png', ancho: 420, alto: 478 },
};

const T = 'images/paradas/teatro-carrera';

export const paradas = [
  {
    id: 'teatro-carrera',
    numero: 1,
    nombre: 'Teatro Carrera',
    disponible: true,
    mapa: { x: 45.5, y: 80.5 }, // posición del marcador "1" en el plano
    comoLlegar: [
      'Sal del Metro República hacia la Alameda.',
      'Camina 4 cuadras hacia el oriente por la vereda sur.',
      'Llega al edificio del Ex Teatro Carrera.',
    ],
    imagenes: {
      foto: `${T}/foto.webp`,
      circulo: `${T}/fachada-circulo.webp`,
      // Vista que "ve" la cámara simulada (ilustración frontal)
      fachada: { src: `${T}/fachada.webp`, ancho: 1078, alto: 1033 },
    },
    ficha: {
      descripcion:
        'Ubicado en los faldeos del histórico Barrio Concha & Toro, el Teatro Carrera fue inaugurado en la década de 1940, convirtiéndose rápidamente en un epicentro clave de la vida cultural, cinematográfica y teatral de Santiago durante el siglo XX.',
      estilo:
        'Art Déco Tardío y Racionalista, caracterizado por líneas geométricas puras, volúmenes imponentes y relieves ornamentales sobrios en su fachada.',
    },
    ticket: {
      coleccionable: 1,
      numero: 'Nº 00001',
      codigo: 'TC-001-00001',
      estilo: 'Art Decó Tardío y Racionalista',
      lugarFecha: 'Santiago, Chile 1940.',
    },
    misiones: [
      {
        id: 'mascarones',
        numero: 1,
        boton: '¡Primera misión!',
        instruccion:
          '“Encuentra con tu cámara los dos mascarones de teatro en las pilastras de la fachada”',
        aviso: '“Para completar esta misión in situ, activa los permisos de cámara”',
        ilustracion: `${T}/mascarones-ilustracion.webp`,
        // Objetivos que hay que encontrar en la fachada (cámara simulada)
        objetivos: [
          {
            id: 'bufon',
            nombre: 'Mascarón bufón',
            punto: { x: 34.6, y: 66 },
            recorte: { src: `${T}/mensula-bufon.png`, x: 30.52, y: 62.54, ancho: 8.26, alto: 13.46 },
          },
          {
            id: 'rostro-femenino',
            nombre: 'Mascarón de rostro femenino',
            punto: { x: 66, y: 66 },
            recorte: { src: `${T}/mensula-rostro-femenino.png`, x: 61.78, y: 62.54, ancho: 8.44, alto: 13.46 },
          },
        ],
        hallazgo: {
          nombre: 'Mascarones de la fachada',
          imagen: `${T}/mascarones-foto.webp`,
          datoCurioso:
            'Estas caras representan las máscaras clásicas del Drama y la Comedia griega, adaptadas al estilo Art Decó.',
        },
        modelos: [
          {
            id: 'comedia',
            etiqueta: 'Comedia',
            titulo: 'Ménsula con mascarón bufón',
            src: 'models/Mensula_mascaron_bufon_1.glb',
            dimensiones: { ancho: 0.41, alto: 1.32, fondo: 0.44 },
          },
          {
            id: 'drama',
            etiqueta: 'Drama',
            titulo: 'Ménsula con mascarón de rostro femenino',
            src: 'models/Mensula_mascaron_rostro_femenino_1.glb',
            dimensiones: { ancho: 0.41, alto: 1.32, fondo: 0.44 },
          },
        ],
        provisional: false,
      },
      {
        id: 'balcon',
        numero: 2,
        boton: '¡Segunda misión!',
        instruccion:
          '“Encuentra con tu cámara el balcón central con su puerta-ventana, sobre el acceso del teatro” [texto provisional]',
        aviso: '“Para completar esta misión in situ, activa los permisos de cámara”',
        ilustracion: `${T}/balcon-puerta-ventana.png`,
        objetivos: [
          {
            id: 'balcon',
            nombre: 'Balcón con puerta-ventana',
            punto: { x: 50.5, y: 44 },
            recorte: { src: `${T}/balcon-puerta-ventana.png`, x: 38.5, y: 27.49, ancho: 24.03, alto: 23.04 },
          },
        ],
        hallazgo: {
          nombre: 'Balcón con puerta-ventana',
          imagen: `${T}/balcon-puerta-ventana.png`,
          datoCurioso:
            'El balcón central marca el eje de simetría de la fachada: desde él, el edificio se ordena en dos mitades idénticas, un recurso clásico para dar solemnidad al acceso. [Texto provisional]',
        },
        modelos: [
          {
            id: 'balcon',
            etiqueta: 'Balcón',
            titulo: 'Balcón con puerta-ventana',
            src: 'models/Balcon_puerta_ventana.glb',
            dimensiones: { ancho: 4.28, alto: 4.06, fondo: 1.36 },
          },
        ],
        provisional: true,
      },
    ],
  },
  // Paradas de la entrega final (por ahora solo marcadores en el mapa)
  { id: 'parada-2', numero: 2, nombre: 'Próximamente', disponible: false, mapa: { x: 73.3, y: 71.5 } },
  { id: 'parada-3', numero: 3, nombre: 'Próximamente', disponible: false, mapa: { x: 72.9, y: 53.6 } },
  { id: 'parada-4', numero: 4, nombre: 'Próximamente', disponible: false, mapa: { x: 86.2, y: 40.8 } },
  { id: 'parada-5', numero: 5, nombre: 'Próximamente', disponible: false, mapa: { x: 84.5, y: 28.2 } },
];
