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

/**
 * MATERIALIDAD (indicadores del visor 3D)
 * Cada punto se ancla a un nodo vacío del .glb (`ancla`, nombres hs_…).
 * `fuentes` indica de dónde sale el dato:
 *   'foto'      → visible en las fotografías de la fachada (images/teatro carrera/)
 *   'ficha'     → ficha técnica entregada por el equipo
 *   'pendiente' → no se puede confirmar todavía: pendiente de verificación
 * No se asignan materiales por suposición.
 */
const MAT_MENSULA = 'Hormigón armado y mortero de cemento moldeado (piedra artificial). Terminación pintada en gris verdoso.';
const materialidadMensula = (tipo) => [
  {
    ancla: 'hs_1_abaco', nombre: 'Ábaco con rosetas', materialidad: MAT_MENSULA,
    descripcion: 'Bloque superior con un panel rehundido y dos rosetas, al frente y en cada costado.',
    funcion: 'Recibe la losa del balcón y reparte su peso sobre la ménsula.',
    fuentes: ['foto', 'ficha'],
  },
  {
    ancla: 'hs_2_anclaje', nombre: 'Anclaje metálico interno',
    materialidad: 'Estructura interna de anclaje metálico, según la ficha técnica. No es visible: tipo y estado pendientes de verificación.',
    descripcion: 'Armadura oculta dentro de la pieza que la une al muro de la fachada.',
    funcion: 'Sujeta la ménsula al muro para que pueda sostener el vuelo del balcón.',
    fuentes: ['ficha', 'pendiente'],
  },
  tipo === 'bufon'
    ? {
        ancla: 'hs_3_tocado', nombre: 'Gorro de bufón con cascabeles', materialidad: MAT_MENSULA,
        descripcion: 'Gorro ajustado a la cabeza, rematado por tres esferas: una arriba y una a cada lado.',
        funcion: 'Ornamental: identifica al personaje cómico.',
        fuentes: ['foto', 'ficha'],
      }
    : {
        ancla: 'hs_3_tocado', nombre: 'Cabello listado', materialidad: MAT_MENSULA,
        descripcion: 'Cabello con raya al centro, en mechones que enmarcan el rostro y caen hasta el collar.',
        funcion: 'Ornamental: enmarca el rostro del personaje.',
        fuentes: ['foto', 'ficha'],
      },
  {
    ancla: 'hs_4_mascaron',
    nombre: tipo === 'bufon' ? 'Mascarón de bufón (Comedia)' : 'Mascarón de rostro femenino (Drama)',
    materialidad: MAT_MENSULA,
    descripcion:
      (tipo === 'bufon' ? 'Rostro sonriente en alto relieve.' : 'Rostro sereno en alto relieve.') +
      ' En este modelo la cara es una reconstrucción estilizada a partir de las fotografías.',
    funcion: 'Ornamental y simbólica: alude al teatro y a sus géneros.',
    fuentes: ['foto', 'ficha'],
  },
  tipo === 'bufon'
    ? {
        ancla: 'hs_5_collar', nombre: 'Gola plisada', materialidad: MAT_MENSULA,
        descripcion: 'Cuello ancho de pliegues radiales bajo el mentón, propio del traje de bufón.',
        funcion: 'Ornamental: separa la cabeza del cuerpo escamado.',
        fuentes: ['foto', 'ficha'],
      }
    : {
        ancla: 'hs_5_collar', nombre: 'Collar de perlas y puntas', materialidad: MAT_MENSULA,
        descripcion: 'Collar de perlas con puntas que cuelgan hacia abajo, cada una rematada en un cascabel.',
        funcion: 'Ornamental: separa la cabeza del cuerpo escamado.',
        fuentes: ['foto', 'ficha'],
      },
  {
    ancla: 'hs_6_escamas', nombre: 'Cuerpo escamado', materialidad: MAT_MENSULA,
    descripcion: 'Frente de la consola cubierto de escamas superpuestas, en filas alternadas.',
    funcion: 'Ornamental; el cuerpo trabaja como voladizo que lleva la carga hacia el muro.',
    fuentes: ['foto', 'ficha'],
  },
  {
    ancla: 'hs_7_voluta', nombre: 'Perfil en S con voluta lateral', materialidad: MAT_MENSULA,
    descripcion: 'Perfil curvo en S con una banda de borde y una espiral en relieve en cada costado.',
    funcion: 'Da forma a la consola: su curva acompaña el paso de la carga hacia el muro.',
    fuentes: ['foto', 'ficha'],
  },
  {
    ancla: 'hs_8_rodillo', nombre: 'Palmeta y rodillo con gallones', materialidad: MAT_MENSULA,
    descripcion: 'Rodillo horizontal acanalado con espirales en los extremos y una palmeta en abanico encima.',
    funcion: 'Remata la curva inferior de la ménsula.',
    fuentes: ['foto', 'ficha'],
  },
  {
    ancla: 'hs_9_pinjante', nombre: 'Pinjante escalonado', materialidad: MAT_MENSULA,
    descripcion: 'Dado moldurado y, debajo, una media rueda de anillos escalonados con un botón al centro.',
    funcion: 'Remate colgante que cierra la pieza por debajo.',
    fuentes: ['foto', 'ficha'],
  },
];
const materialidadConjunto = [
  {
    ancla: 'hs_1_mascaron_comedia', nombre: 'Ménsula de la Comedia', materialidad: MAT_MENSULA,
    descripcion: 'Ménsula con mascarón de bufón, a la izquierda del par.',
    funcion: 'Sostiene, junto a su pareja, la losa del balcón sobre el acceso.',
    fuentes: ['foto', 'ficha'],
  },
  {
    ancla: 'hs_2_mascaron_drama', nombre: 'Ménsula del Drama', materialidad: MAT_MENSULA,
    descripcion: 'Ménsula con mascarón de rostro femenino, a la derecha del par.',
    funcion: 'Sostiene, junto a su pareja, la losa del balcón sobre el acceso.',
    fuentes: ['foto', 'ficha'],
  },
  {
    ancla: 'hs_3_acanto', nombre: 'Panel de hoja de acanto',
    materialidad: 'Terminación pintada en gris verdoso, como las ménsulas. Material de la pieza: pendiente de verificación.',
    descripcion: 'Hoja de acanto colgante entre ambas ménsulas, que termina en una espiral.',
    funcion: 'Ornamental: une visualmente el par de ménsulas.',
    fuentes: ['foto', 'pendiente'],
  },
  {
    ancla: 'hs_4_abaco', nombre: 'Ábacos', materialidad: MAT_MENSULA,
    descripcion: 'Cada ménsula tiene su propio ábaco con rosetas; ambos reciben la misma losa.',
    funcion: 'Reparten el peso del balcón sobre el par.',
    fuentes: ['foto', 'ficha'],
  },
  {
    ancla: 'hs_5_pinjante', nombre: 'Medidas del conjunto',
    materialidad: MAT_MENSULA,
    descripcion: 'Alto aproximado de 1,60 a 1,80 m, ancho conjunto de 1,10 a 1,25 m y vuelo de 0,45 a 0,55 m (ficha técnica). El modelo mide 1,66 m de alto, 1,24 m de ancho y 0,55 m de vuelo.',
    funcion: 'Referencia de escala del par de ménsulas.',
    fuentes: ['ficha'],
  },
];
const MAT_BALAUSTRADA = 'Tono crema visible en la fotografía. Material: pendiente de verificación.';
const materialidadBalcon = [
  {
    ancla: 'hs_1_losa', nombre: 'Losa del balcón',
    materialidad: 'Terminación pintada en gris verdoso, igual que la planta baja (fotografía). Material estructural: pendiente de verificación.',
    descripcion: 'Losa corrida en voladizo, con moldura en el canto, sobre el acceso del teatro.',
    funcion: 'Piso del balcón; se apoya en los pares de ménsulas con mascarones.',
    fuentes: ['foto', 'pendiente'],
  },
  {
    ancla: 'hs_2_balaustre', nombre: 'Balaustres torneados', materialidad: MAT_BALAUSTRADA,
    descripcion: 'Balaustres de perfil torneado con un bulbo en la parte baja, en tramos de 8 y 12 piezas.',
    funcion: 'Forman la baranda: protegen sin cerrar la vista.',
    fuentes: ['foto', 'pendiente'],
  },
  {
    ancla: 'hs_3_pilar', nombre: 'Pilares macizos', materialidad: MAT_BALAUSTRADA,
    descripcion: 'Pilares lisos con un panel rehundido que separan los tramos de balaustres.',
    funcion: 'Dan rigidez a la baranda y marcan el ritmo de la fachada.',
    fuentes: ['foto', 'pendiente'],
  },
  {
    ancla: 'hs_4_pasamanos', nombre: 'Pasamanos', materialidad: MAT_BALAUSTRADA,
    descripcion: 'Barandal superior continuo, con una pequeña cornisa.',
    funcion: 'Une los balaustres y sirve de apoyo para las manos.',
    fuentes: ['foto', 'pendiente'],
  },
  {
    ancla: 'hs_5_zocalo', nombre: 'Zócalo', materialidad: MAT_BALAUSTRADA,
    descripcion: 'Base corrida sobre la que se apoyan los balaustres.',
    funcion: 'Separa la baranda del piso y reparte su peso sobre la losa.',
    fuentes: ['foto', 'pendiente'],
  },
  {
    ancla: 'hs_6_totem', nombre: 'Tótems de los extremos',
    materialidad: 'Yeso moldeado, en tono crema.',
    descripcion: 'Pilares macizos que cierran cada lado del balcón, con relieves de hojas en forma de abanico y franjas laterales con greñas (racimos de hojas).',
    funcion: 'Rematan la baranda en ambos extremos y enmarcan el balcón.',
    fuentes: ['foto'],
  },
  {
    ancla: 'hs_7_ventana', nombre: 'Ventanas con marcos de madera',
    materialidad: 'Marcos de madera, según las fotografías del equipo. Tipo de madera y estado: pendiente de verificación.',
    descripcion: 'Puertas-ventana de dos hojas con travesaño, montantes y vidrios, que dan salida al balcón.',
    funcion: 'Comunican el interior del teatro con el balcón y dan luz a la planta alta.',
    fuentes: ['foto', 'pendiente'],
  },
  {
    ancla: 'hs_8_escuadra', nombre: 'Escuadras Art Decó', materialidad: MAT_BALAUSTRADA,
    descripcion: 'Escuadras escalonadas de líneas curvas, ubicadas entre las ventanas, típicas del Art Decó.',
    funcion: 'Afirman el balcón o la ventana del nivel superior.',
    fuentes: ['foto', 'pendiente'],
  },
];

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
        'Ubicado en los faldeos del histórico Barrio Concha & Toro, el Teatro Carrera fue construido en 1926, convirtiéndose rápidamente en un epicentro clave de la vida cultural, cinematográfica y teatral de Santiago durante el siglo XX.',
      estilo:
        'Neoclásico, con influencias barrocas y detalles Art\u00a0Decó.',
    },
    ticket: {
      coleccionable: 1,
      numero: 'Nº 00001',
      codigo: 'TC-001-00001',
      estilo: 'Neoclásico, con influencias barrocas y detalles Art\u00a0Decó.',
      lugarFecha: 'Santiago, Chile 1926.',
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
            src: 'models/v2/Mensula_bufon_v2.glb',
            dimensiones: { ancho: 0.56, alto: 1.66, fondo: 0.55 },
            materialidad: materialidadMensula('bufon'),
          },
          {
            id: 'drama',
            etiqueta: 'Drama',
            titulo: 'Ménsula con mascarón de rostro femenino',
            src: 'models/v2/Mensula_femenino_v2.glb',
            dimensiones: { ancho: 0.56, alto: 1.66, fondo: 0.51 },
            materialidad: materialidadMensula('femenino'),
          },
          {
            id: 'conjunto',
            etiqueta: 'Conjunto',
            titulo: 'Par de ménsulas con hoja de acanto',
            src: 'models/v2/Mensulas_conjunto_v2.glb',
            dimensiones: { ancho: 1.24, alto: 1.66, fondo: 0.55 },
            materialidad: materialidadConjunto,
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
            titulo: 'Balcón corrido con balaustrada',
            src: 'models/v2/Balcon_corrido_v2.glb',
            dimensiones: { ancho: 6.94, alto: 3.29, fondo: 1.1 },
            materialidad: materialidadBalcon,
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
