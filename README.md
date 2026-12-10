# Barrio Concha y Toro

Experiencia web interactiva de exploración arquitectónica patrimonial del Barrio Concha y Toro (Santiago de Chile), construida con **ilustraciones originales en capas**, efectos **2.5D**, **hotspots**, animaciones de **extracción**, **fichas** informativas y un **visor 3D** para analizar los detalles encontrados. Diseño de interfaz basado en el archivo Figma del proyecto.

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
index.html            Estructura de todas las pantallas
styles.css            Diseño visual (mobile first, tokens del Figma)
main.js               Coordina los módulos mediante un bus de eventos
data/elementos.js     CONTENIDO: recorrido, paradas, misiones, modelos 3D y escena piloto
modules/navigation.js Direcciones (#/mapa, #/parada/...) y botón Atrás del navegador
modules/parallax.js   Visor 2.5D por capas
modules/hotspots.js   Puntos interactivos (mapa, objetivos de la cámara, escena)
modules/camara.js     Cámara simulada: buscar el detalle en la fachada
modules/extraction.js Animación del elemento que se desprende de la fachada
modules/visor3d.js    Visor 3D (girar, acercar, doble toque para ver detalle)
modules/ficha.js      Ficha del edificio y ficha de la escena piloto
modules/ticket.js     Ticket coleccionable y galería
images/               Ilustraciones (ver images/README.md)
models/               Modelos 3D optimizados; originales en models/originales/
vendor/three/         Three.js 0.187.0 (copia local, licencia MIT)
```

## Recorrido piloto (preentrega)

Inicio → Mapa → Ficha del Teatro Carrera → Misión 1 (mascarones) → Cámara → ¡Encontrado! → Ver en 3D → Misión 2 (balcón) → … → Ticket coleccionable → Galería.

- La **cámara es simulada**: se arrastra la ilustración de la fachada hasta encuadrar el detalle.
- El progreso (misiones completadas y tickets) se guarda en el navegador (`localStorage`, clave `cyt-progreso-v1`). Recargar la página **no** lo borra.
- **Reiniciar experiencia** (en la pantalla del ticket y en la galería, cuando hay avance): pide confirmación y borra solo el avance, en memoria y en el navegador. Las misiones, la cámara, la extracción, los tickets y la galería vuelven al estado inicial; no se tocan modelos, imágenes ni otros datos. Si hay otra pestaña abierta, también se actualiza.
- **Ver de nuevo** (en el mapa) es distinto: solo permite repasar lo ya descubierto, sin borrar nada.
- La escena ilustrada de la Etapa 1 se conserva en `#/escena/piloto`.

## Editar contenido

Todo el texto patrimonial está en `data/elementos.js`. Para corregir una ficha o mover un punto no hace falta tocar el código. Las posiciones se escriben en **%** sobre la ilustración.

## Estado actual (preentrega)

**Experiencia piloto completa de un edificio: Teatro Carrera.**

| Parte | Estado |
|---|---|
| Inicio, mapa y barra de pestañas (diseño Figma) | ✅ Listo |
| Ficha del edificio (foto, historia, estilo, avance) | ✅ Listo |
| Misión 1 · Mascarones (Comedia y Drama) | ✅ Lista, contenido definitivo |
| Misión 2 · Balcón con puerta-ventana | ⚠️ Funciona, **contenido provisional** (ver abajo) |
| Cámara simulada + detección + extracción | ✅ Listo |
| Visor 3D | ✅ Listo |
| Dato curioso, ticket coleccionable (con giro) y galería | ✅ Listo |
| Paradas 2 a 5 | Aparecen como "Próximamente" (entrega final) |
| Escena ilustrada de la Etapa 1 | Se conserva en `#/escena/piloto` |

### Visor 3D

Al completar una misión, el botón **Ver en 3D** abre los modelos del detalle encontrado (`modules/visor3d.js`, Three.js 0.187.0 servido desde `vendor/three/`).

- **Girar:** arrastrar con un dedo o con el mouse.
- **Acercar / alejar:** pellizcar con dos dedos, rueda del mouse o botones **+ / −**.
- **Ver un detalle:** doble toque o doble clic sobre el modelo; **⟲** vuelve a la vista inicial.
- Indicaciones visibles: mano animada hasta la primera interacción y leyenda de gestos.
- Misión 1 tiene dos modelos (selector **Comedia / Drama**); Misión 2, uno (balcón).
- Modelos comprimidos con Meshopt, sin pérdida visible; originales en `models/originales/` (ver `models/README.md`).

### Contenido provisional (pendiente de revisión)

Marcado en `data/elementos.js` con `provisional: true` y el texto **[texto provisional]**:

- **Misión 2 · Balcón con puerta-ventana** (`paradas[0].misiones[1]`): instrucción de la misión y dato curioso "¿Sabías qué…?".
- Escena ilustrada de la Etapa 1 (`#/escena/piloto`): ilustraciones y fichas de prueba.

Pendientes para la entrega final: textos verificados de la Misión 2, paradas 2 a 5, recortes de mayor resolución para la extracción, cámara real.

## Publicación

Es un sitio estático: no necesita compilación ni servicios externos (salvo Google Fonts, que si falla solo cambia la tipografía).

**GitHub Pages:** Settings → Pages → *Build and deployment* → Source: **Deploy from a branch** → Branch: **main** / **(root)** → Save. A los pocos minutos queda en `https://natisabelcar.github.io/barrio-concha-y-toro/`. El archivo `.nojekyll` evita que GitHub procese los archivos.
