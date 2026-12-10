# Modelos 3D

Modelos `.glb` que se muestran en el **visor 3D** (`modules/visor3d.js`) al completar una misión.

## Organización

```
models/
  originales/   Archivos tal como se subieron. NO se modifican ni se borran.
  *.glb         Copias optimizadas (las que usa el sitio).
```

## Optimización

Las copias de `models/` se comprimieron con **Meshopt** (`EXT_meshopt_compression`), sin simplificar la geometría (no se quitan triángulos):

- posiciones a 16 bits, normales a 12 bits, coordenadas de textura a 14 bits;
- el visor las descomprime con `vendor/three/examples/jsm/libs/meshopt_decoder.module.js`.

Se comprobó renderizando original y comprimido con la misma cámara (vista completa y acercamiento a los rostros): difieren en menos del 0,03 % de los píxeles, sin diferencia visible en relieves ni detalles.

| Modelo (piloto Teatro Carrera) | Original | Optimizado |
|---|---|---|
| Mensula_mascaron_bufon_1.glb | 2,7 MB | 0,7 MB |
| Mensula_mascaron_rostro_femenino_1.glb | 3,0 MB | 0,8 MB |
| Balcon_puerta_ventana.glb | 1,9 MB | 0,5 MB |

### Para optimizar un modelo nuevo

1. Copiar el original en `models/originales/`.
2. Ejecutar (requiere Node.js):

   ```bash
   npx @gltf-transform/cli meshopt models/originales/NOMBRE.glb models/NOMBRE.glb --level high --quantize-position 16 --quantize-normal 12 --quantize-texcoord 14
   ```

3. Registrar el modelo en la misión correspondiente de `data/elementos.js` (`modelos: [...]`).

## Versión 2 (`models/v2/`) — reconstrucción a partir de fotografías

Modelos rehechos con las fotografías reales del Teatro Carrera (`images/teatro carrera/`) y la ficha técnica. **No reemplazan ni borran** a los anteriores: los modelos de `models/` y `models/originales/` quedan como respaldo.

| Modelo | Qué es | Medidas (an × al × fo) | Peso |
|---|---|---|---|
| `Mensula_bufon_v2.glb` | Ménsula con mascarón bufón (Comedia) | 0,56 × 1,66 × 0,55 m | 0,46 MB |
| `Mensula_femenino_v2.glb` | Ménsula con rostro femenino (Drama) | 0,56 × 1,66 × 0,51 m | 0,58 MB |
| `Mensulas_conjunto_v2.glb` | Par de ménsulas con panel de hoja de acanto | 1,24 × 1,66 × 0,55 m | 1,07 MB |
| `Balcon_corrido_v2.glb` | Balcón corrido con balaustrada, tótems con greñas, ventanas con marcos de madera y escuadras Art Decó (incluye un muro de contexto) | 6,94 × 3,29 × 1,10 m | 0,30 MB |

- Origen centrado, escala real en metros, material PBR embebido (pintura satinada gris verdosa, rugosidad 0,45; balaustrada crema) y oclusión ambiental horneada por vértice.
- Las caras de los mascarones reutilizan la geometría del modelo anterior, con más relieve: siguen siendo **estilizadas**. Para una copia fiel se recomienda fotogrametría (por ejemplo, Polycam o RealityScan).
- Cada `.glb` trae nodos vacíos `hs_…` que sirven de anclaje a los **indicadores de materialidad** del visor; sus textos y fuentes están en `data/elementos.js`.
- Se generan con Blender (módulo `bpy`) mediante los scripts de `herramientas/modelos/`:

  ```bash
  pip install bpy
  python3 herramientas/modelos/mensula.py -- bufon salida.glb      # bufon | femenino | conjunto
  python3 herramientas/modelos/balcon.py -- salida.glb
  ```

  y luego se comprimen con el mismo comando Meshopt de arriba.
