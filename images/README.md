# Ilustraciones

## Recorrido (diseño Figma)

```
images/
  ui/                      logo, lema, capitel e íconos de la barra de pestañas
  inicio/                  casona y peatona de la pantalla de inicio
  mapa/                    mapa ilustrado del recorrido
  paradas/<id-parada>/     foto, fachada (para la cámara), recortes y piezas de cada misión
```

Exportadas del archivo Figma "app virtual concha y toro" y optimizadas (WebP / PNG).

## Escena piloto (Etapa 1)

Las imágenes de `escenas/` y `elementos/` son **provisionales**: dibujos simples generados solo para probar la mecánica. Se reemplazan por las ilustraciones originales manteniendo los mismos nombres de archivo, o actualizando las rutas en `data/elementos.js`.

## Organización

```
images/
  escenas/<id-escena>/   capas de cada escena
    fondo.png            cielo, cerros y edificios lejanos (puede ser opaca)
    medio.png            fachada principal (transparente)
    frente.png           primer plano: árboles, faroles, suelo (transparente)
  elementos/<id>.png     recorte aislado de cada elemento destacado
```

## Especificaciones para las capas

- **Formato:** PNG con transparencia (luego se optimizará a WebP).
- **Tamaño:** todas las capas de una escena deben tener **exactamente el mismo tamaño** y estar alineadas entre sí. Escena piloto: **1200 × 2000 px** (vertical, proporción 3:5). Para la versión final se recomienda trabajar al doble (2400 × 4000) y exportar.
- **Zona segura:** en teléfonos se recortan un poco los costados. Lo importante debe quedar en el ~70 % central del ancho.
- **Capas sugeridas:** 2 a 4. Mientras más separadas en profundidad, mejor el efecto 2.5D.
- **Bordes:** conviene que las capas cercanas sobresalgan un poco por los lados (unos 40 px), porque al moverse no deben dejar huecos.

## Recortes de elementos (para la extracción)

- Cada elemento destacado (mirador, balcón, puerta…) se exporta **aislado**, con fondo transparente, **a la misma escala** que en la escena.
- Se anota su caja (x, y, ancho, alto en px dentro de la escena) y se registra en `data/elementos.js` en porcentaje: `x% = x / ancho_escena × 100`, `y% = y / alto_escena × 100`.
- Idealmente, la capa `medio.png` debería tener una versión con el "hueco" o la superficie de muro detrás del elemento. Se usará en la Etapa 4.
