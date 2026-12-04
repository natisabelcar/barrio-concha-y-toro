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
