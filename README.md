# Barrio Concha y Toro

Experiencia web interactiva de exploración arquitectónica patrimonial del Barrio Concha y Toro (Santiago de Chile), construida con **ilustraciones originales en capas**, efectos **2.5D**, **hotspots**, animaciones de **extracción** y **fichas** informativas. No depende de modelos 3D.

Diseñada primero para móviles; también funciona en computadores.

## Cómo verla en tu computador

Los módulos de JavaScript no funcionan abriendo `index.html` con doble clic: hace falta un servidor local. Cualquiera de estas opciones sirve:

- VS Code → extensión **Live Server** → "Open with Live Server".
- Terminal, en la carpeta del proyecto:

  ```bash
  python3 -m http.server 8000
  ```

  y luego abrir <http://localhost:8000>.

## Estructura

```
index.html            Estructura de la página (portada, escena, extracción, ficha)
styles.css            Diseño visual (mobile first)
main.js               Coordina los módulos mediante un bus de eventos
data/elementos.js     CONTENIDO: escenas, capas, elementos, hotspots y fichas
modules/navigation.js Direcciones (#/escena/...) y botón Atrás del navegador
modules/parallax.js   Visor 2.5D por capas
modules/hotspots.js   Puntos interactivos sobre la ilustración
modules/extraction.js Animación del elemento que se desprende de la fachada
modules/ficha.js      Panel de información patrimonial
images/               Ilustraciones (ver images/README.md)
models/               En reserva; el proyecto no usa 3D
```

## Editar contenido

Todo el texto patrimonial está en `data/elementos.js`. Para corregir una ficha o mover un punto no hace falta tocar el código. Las posiciones se escriben en **%** sobre la ilustración.

## Estado

**Etapa 1 – Esqueleto funcional** con una escena piloto y contenido **provisional**.

## Publicación

Funciona directamente en GitHub Pages (Settings → Pages → rama y carpeta raíz).
