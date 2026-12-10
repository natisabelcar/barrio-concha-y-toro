/**
 * VISOR 3D · Vista de análisis tridimensional de un elemento
 * ------------------------------------------------------------------
 * Muestra un modelo .glb centrado, con iluminación suave de estudio,
 * sobre el fondo papel del proyecto. Se puede girar (arrastrar con el
 * dedo o el mouse) y ampliar (pellizcar, rueda del mouse o botones + / −).
 * Doble toque (o doble clic) sobre el modelo acerca la vista a ese detalle.
 * Los modelos están comprimidos con Meshopt (ver models/README.md).
 *
 * Indicadores de materialidad: si el modelo trae `materialidad` (en
 * data/elementos.js), se dibujan puntos numerados anclados a nodos vacíos
 * del .glb (hs_…). Siguen el giro y el zoom, se atenúan cuando quedan
 * detrás del modelo y, al tocarlos, abren una tarjeta con nombre,
 * materialidad, descripción, función y la fuente del dato.
 *
 * Three.js se descarga SOLO la primera vez que se abre el visor
 * (importación dinámica). La experiencia 2.5D no depende de él.
 * Three.js se sirve desde el propio sitio (vendor/three, versión fijada
 * en el "importmap" de index.html): no depende de servicios externos.
 *
 * Este módulo no sabe nada de rutas ni fichas: recibe una lista de
 * modelos (de data/elementos.js) y avisa en el bus cuando el usuario
 * pide volver (`visor3d:volver`) o elige otro modelo (`visor3d:modelo`). Así podrá reutilizarse más
 * adelante, por ejemplo, desde una experiencia con cámara real o
 * realidad aumentada (la carga de modelos queda en `cargarModelo`).
 */

const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esTactil = () => window.matchMedia('(pointer: coarse), (hover: none)').matches || navigator.maxTouchPoints > 0;

// Paleta del proyecto (coincide con styles.css)
const COLOR_PAPEL = 0xefe6d6;
const COLOR_CALIDO = 0xfff1dc;
const COLOR_SUELO = 0xb9a988;

export function crearVisor3D({ bus, raiz, lienzo, titulo, medidas, selector, carga, cargaTexto, error, pista, gesto, btnVolver, btnRestablecer, btnAcercar, btnAlejar }) {
  let motor = null;        // se crea al primer uso
  let modeloActual = null; // { id, src, objeto, encuadre }
  let abierto = false;
  let solicitud = 0;       // evita que una carga lenta se muestre tras cerrar

  btnVolver.addEventListener('click', () => bus.dispatchEvent(new CustomEvent('visor3d:volver')));
  btnRestablecer.addEventListener('click', () => {
    if (!motor || !modeloActual) return;
    cerrarTarjeta(false);
    encuadrar(modeloActual.encuadre, true);
  });
  btnAcercar?.addEventListener('click', () => zoom(0.78));
  btnAlejar?.addEventListener('click', () => zoom(1 / 0.78));
  document.addEventListener('keydown', (e) => {
    if (!abierto || e.key !== 'Escape') return;
    if (marcas.activa != null) return cerrarTarjeta(true);
    bus.dispatchEvent(new CustomEvent('visor3d:volver'));
  });

  // ---------- Indicadores de materialidad ----------
  const capaMarcas = document.createElement('div');
  capaMarcas.className = 'visor3d__marcas';
  const btnMateriales = document.createElement('button');
  btnMateriales.type = 'button';
  btnMateriales.className = 'visor3d__alternar';
  btnMateriales.hidden = true;
  const tarjeta = document.createElement('section');
  tarjeta.className = 'visor3d__tarjeta';
  tarjeta.setAttribute('role', 'dialog');
  tarjeta.setAttribute('aria-labelledby', 'visor3d-tarjeta-nombre');
  tarjeta.hidden = true;
  raiz.append(capaMarcas, btnMateriales, tarjeta);

  const FUENTES = {
    foto: { clase: 'foto', texto: '✓ Visible en fotografía' },
    ficha: { clase: 'ficha', texto: 'Ficha técnica' },
    pendiente: { clase: 'pendiente', texto: 'Pendiente de verificación' },
  };
  const marcas = { lista: [], visibles: true, activa: null, cuadro: 0 };

  btnMateriales.addEventListener('click', () => {
    marcas.visibles = !marcas.visibles;
    if (!marcas.visibles) cerrarTarjeta(false);
    pintarAlternar();
  });

  function pintarAlternar() {
    btnMateriales.setAttribute('aria-pressed', String(marcas.visibles));
    btnMateriales.innerHTML = `<i aria-hidden="true">${marcas.visibles ? '●' : '○'}</i> Materialidad · ${marcas.lista.length}`;
    capaMarcas.hidden = !marcas.visibles;
  }

  function limpiarMarcas() {
    cerrarTarjeta(false);
    capaMarcas.replaceChildren();
    marcas.lista = [];
    btnMateriales.hidden = true;
  }

  function crearMarcas(modelo3d, grupo) {
    limpiarMarcas();
    const puntos = modelo3d.materialidad ?? [];
    puntos.forEach((p, i) => {
      const nodo = grupo.getObjectByName(p.ancla);
      if (!nodo) return console.warn('[visor3d] Falta el ancla', p.ancla, 'en', modelo3d.src);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'visor3d__marca' + (p.fuentes?.includes('pendiente') ? ' visor3d__marca--pendiente' : '');
      b.textContent = String(i + 1);
      b.setAttribute('aria-label', `${i + 1}. ${p.nombre}`);
      b.addEventListener('click', (e) => { e.stopPropagation(); abrirTarjeta(marcas.lista.findIndex((m) => m.boton === b)); });
      capaMarcas.append(b);
      marcas.lista.push({ punto: p, nodo, boton: b, pos: new motor.THREE.Vector3(), oculta: false });
    });
    btnMateriales.hidden = marcas.lista.length === 0;
    pintarAlternar();
  }

  function abrirTarjeta(i) {
    const m = marcas.lista[i];
    if (!m) return;
    marcas.activa = i;
    marcas.lista.forEach((x, k) => x.boton.classList.toggle('visor3d__marca--activa', k === i));
    const p = m.punto;
    const pend = p.fuentes?.includes('pendiente');
    tarjeta.innerHTML = `
      <div class="visor3d__tarjeta-sup">
        <span class="visor3d__tarjeta-num${pend ? ' visor3d__tarjeta-num--pendiente' : ''}">${i + 1}</span>
        <span class="visor3d__tarjeta-ante">Componente ${i + 1} de ${marcas.lista.length}</span>
        <button type="button" class="visor3d__tarjeta-cerrar" aria-label="Cerrar">×</button>
      </div>
      <h3 class="visor3d__tarjeta-nombre" id="visor3d-tarjeta-nombre"></h3>
      <dl class="visor3d__tarjeta-datos">
        <div><dt>Materialidad</dt><dd data-campo="materialidad"></dd></div>
        <div><dt>Descripción</dt><dd data-campo="descripcion"></dd></div>
        <div><dt>Función</dt><dd data-campo="funcion"></dd></div>
      </dl>
      <p class="visor3d__fuentes"></p>`;
    tarjeta.querySelector('h3').textContent = p.nombre;
    for (const campo of ['materialidad', 'descripcion', 'funcion']) tarjeta.querySelector(`[data-campo="${campo}"]`).textContent = p[campo] ?? '—';
    const fuentes = tarjeta.querySelector('.visor3d__fuentes');
    (p.fuentes ?? []).forEach((f) => {
      const d = FUENTES[f];
      if (!d) return;
      const s = document.createElement('span');
      s.className = `visor3d__fuente visor3d__fuente--${d.clase}`;
      s.textContent = d.texto;
      fuentes.append(s);
    });
    tarjeta.querySelector('.visor3d__tarjeta-cerrar').addEventListener('click', () => cerrarTarjeta(true));
    tarjeta.hidden = false;
    raiz.classList.add('visor3d--con-tarjeta');
    aplicarDesplazamiento();
    // Centrar el componente elegido
    const { camara, controles } = motor;
    controles.autoRotate = false;
    gesto?.classList.add('visor3d__gesto--oculto');
    const destino = m.nodo.getWorldPosition(new motor.THREE.Vector3());
    const dir = camara.position.clone().sub(controles.target).normalize();
    const d = Math.max(controles.minDistance * 1.2, modeloActual.encuadre.distancia * 0.68);
    moverCamara(destino.clone().addScaledVector(dir, d), destino);
  }

  function cerrarTarjeta(devolverFoco) {
    if (marcas.activa == null) return;
    const anterior = marcas.lista[marcas.activa]?.boton;
    marcas.activa = null;
    marcas.lista.forEach((x) => x.boton.classList.remove('visor3d__marca--activa'));
    tarjeta.hidden = true;
    raiz.classList.remove('visor3d--con-tarjeta');
    aplicarDesplazamiento();
    if (devolverFoco) anterior?.focus({ preventScroll: true });
  }

  /** Con la tarjeta abierta, corre el centro de la vista para que el modelo no quede tapado. */
  function aplicarDesplazamiento() {
    if (!motor) return;
    const { camara, renderer } = motor;
    const { width: w, height: h } = renderer.domElement.getBoundingClientRect();
    if (marcas.activa == null || !w || !h) camara.clearViewOffset();
    else if (w >= 700) camara.setViewOffset(w, h, w * 0.16, 0, w, h);   // tarjeta a la derecha
    else camara.setViewOffset(w, h, 0, h * 0.2, w, h);                 // tarjeta abajo
    camara.updateProjectionMatrix();
  }

  /** Cada cuadro: proyecta las anclas a la pantalla y atenúa las ocultas. */
  function actualizarMarcas() {
    if (!marcas.lista.length || !marcas.visibles) return;
    const { THREE, camara, renderer } = motor;
    const r = renderer.domElement.getBoundingClientRect();
    const revisar = (marcas.cuadro++ % 6) === 0;
    const rayo = revisar ? new THREE.Raycaster() : null;
    for (const m of marcas.lista) {
      m.nodo.getWorldPosition(m.pos);
      const p = m.pos.clone().project(camara);
      const fuera = p.z > 1 || Math.abs(p.x) > 1.05 || Math.abs(p.y) > 1.05;
      m.boton.style.transform = `translate(${((p.x + 1) / 2) * r.width}px, ${((1 - p.y) / 2) * r.height}px)`;
      if (revisar) {
        const dir = m.pos.clone().sub(camara.position);
        const dist = dir.length();
        rayo.set(camara.position, dir.normalize());
        rayo.far = dist;
        const [impacto] = rayo.intersectObject(modeloActual.objeto, true);
        m.oculta = !!impacto && impacto.distance < dist - Math.max(0.04, modeloActual.encuadre.radio * 0.04);
      }
      m.boton.classList.toggle('visor3d__marca--oculta', m.oculta);
      m.boton.hidden = fuera;
    }
  }

  function estado(nuevo, mensaje) {
    raiz.dataset.estado = nuevo; // cargando | listo | error
    carga.hidden = nuevo !== 'cargando';
    error.hidden = nuevo !== 'error';
    if (mensaje) error.querySelector('p').textContent = mensaje;
  }

  // ---------- Motor (Three.js) ----------
  async function iniciarMotor() {
    if (motor) return motor;

    const THREE = await import('three');
    const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
    const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
    const { MeshoptDecoder } = await import('three/addons/libs/meshopt_decoder.module.js');

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(COLOR_PAPEL, 0); // transparente: el fondo papel lo pone el CSS
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    lienzo.append(renderer.domElement);

    const escena = new THREE.Scene();

    // Iluminación de estudio suave: entorno reflejado + luz cálida principal
    const pmrem = new THREE.PMREMGenerator(renderer);
    escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    escena.environmentIntensity = 0.75;

    escena.add(new THREE.HemisphereLight(COLOR_CALIDO, COLOR_SUELO, 0.55));

    const luzPrincipal = new THREE.DirectionalLight(COLOR_CALIDO, 1.8);
    luzPrincipal.castShadow = true;
    luzPrincipal.shadow.mapSize.set(2048, 2048);
    luzPrincipal.shadow.radius = 6;
    luzPrincipal.shadow.bias = -0.0005;
    escena.add(luzPrincipal, luzPrincipal.target);

    const luzRelleno = new THREE.DirectionalLight(0xdfe6ef, 0.35);
    escena.add(luzRelleno);

    // Suelo invisible que solo recibe la sombra (se funde con el papel)
    const suelo = new THREE.Mesh(
      new THREE.CircleGeometry(1, 64),
      new THREE.ShadowMaterial({ color: 0x2b2620, opacity: 0.18 })
    );
    suelo.rotation.x = -Math.PI / 2;
    suelo.receiveShadow = true;
    escena.add(suelo);

    const camara = new THREE.PerspectiveCamera(32, 1, 0.01, 200);

    const controles = new OrbitControls(camara, renderer.domElement);
    controles.enableDamping = true;
    controles.dampingFactor = 0.08;
    controles.enablePan = false;           // el modelo siempre queda centrado
    controles.rotateSpeed = esTactil() ? 0.9 : 0.7;
    controles.zoomSpeed = 0.9;
    controles.maxPolarAngle = Math.PI * 0.58; // permite mirar un poco desde abajo
    controles.autoRotateSpeed = 0.6;
    controles.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE };

    // Al primer contacto: se detiene el giro automático y se oculta la pista
    controles.addEventListener('start', () => {
      controles.autoRotate = false;
      gesto?.classList.add('visor3d__gesto--oculto');
      animacionCamara = null;
    });

    // Doble toque / doble clic: acercarse al punto tocado del modelo
    let ultimoToque = { t: 0, x: 0, y: 0 };
    let inicioToque = null;
    renderer.domElement.addEventListener('pointerdown', (e) => { inicioToque = { x: e.clientX, y: e.clientY }; });
    renderer.domElement.addEventListener('pointerup', (e) => {
      if (!inicioToque || Math.hypot(e.clientX - inicioToque.x, e.clientY - inicioToque.y) > 10) return;
      const ahora = performance.now();
      const cerca = Math.hypot(e.clientX - ultimoToque.x, e.clientY - ultimoToque.y) < 40;
      if (ahora - ultimoToque.t < 320 && cerca) {
        ultimoToque.t = 0;
        enfocarPunto(e.clientX, e.clientY);
      } else {
        ultimoToque = { t: ahora, x: e.clientX, y: e.clientY };
      }
    });

    let animacionCamara = null;
    const reloj = new THREE.Clock();

    function bucle() {
      const dt = reloj.getDelta();
      if (animacionCamara) animacionCamara(dt);
      controles.update(dt);
      renderer.render(escena, camara);
      actualizarMarcas();
    }

    function ajustarTamano() {
      const { width, height } = lienzo.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camara.aspect = width / height;
      camara.updateProjectionMatrix();
      aplicarDesplazamiento();
    }
    new ResizeObserver(() => {
      ajustarTamano();
      if (modeloActual && abierto) {
        // Si cambia la orientación, recalculamos la distancia ideal
        modeloActual.encuadre = calcularEncuadre(modeloActual.objeto);
        controles.maxDistance = modeloActual.encuadre.distancia * 2;
      }
    }).observe(lienzo);

    motor = {
      THREE, renderer, escena, camara, controles, suelo, luzPrincipal, luzRelleno,
      cargador: new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), cache: new Map(),
      bucle, ajustarTamano,
      animarCamara(fn) { animacionCamara = fn; },
    };
    return motor;
  }

  /** Carga (o recupera de la memoria) un .glb y lo devuelve centrado sobre el suelo. */
  async function cargarModelo(src, alProgresar) {
    const { THREE, cargador, cache } = motor;
    if (cache.has(src)) return cache.get(src);

    const gltf = await cargador.loadAsync(src, (e) => {
      if (e.lengthComputable) alProgresar(e.loaded / e.total);
    });
    const objeto = gltf.scene;
    objeto.traverse((n) => {
      if (n.isMesh) {
        n.castShadow = true;
        n.receiveShadow = true;
        if (n.material?.map) n.material.map.anisotropy = motor.renderer.capabilities.getMaxAnisotropy();
      }
    });

    // Centrado: base apoyada en y = 0 y centro en el eje vertical
    const caja = new THREE.Box3().setFromObject(objeto);
    const centro = caja.getCenter(new THREE.Vector3());
    objeto.position.x -= centro.x;
    objeto.position.z -= centro.z;
    objeto.position.y -= caja.min.y;

    const grupo = new THREE.Group();
    grupo.add(objeto);
    cache.set(src, grupo);
    return grupo;
  }

  /** Calcula dónde poner la cámara para que el modelo entre completo en pantalla. */
  function calcularEncuadre(objeto) {
    const { THREE, camara } = motor;
    const caja = new THREE.Box3().setFromObject(objeto);
    const tamano = caja.getSize(new THREE.Vector3());
    const esfera = caja.getBoundingSphere(new THREE.Sphere());

    const fovV = THREE.MathUtils.degToRad(camara.fov);
    const fovH = 2 * Math.atan(Math.tan(fovV / 2) * camara.aspect);
    // El modelo ocupa ~66 % del alto (deja aire para la cabecera arriba y
    // el selector y la pista abajo) y ~80 % del ancho. Manda la más exigente.
    const anchoVisto = Math.hypot(tamano.x, tamano.z) * 0.85;
    const distancia = Math.max(
      (tamano.y / 2) / Math.tan(fovV / 2) / 0.66,
      (anchoVisto / 2) / Math.tan(fovH / 2) / 0.8
    ) + Math.max(tamano.x, tamano.z) / 2;

    const objetivo = new THREE.Vector3(0, tamano.y * 0.5, 0);
    // Vista inicial: de frente, levemente girada y desde un poco más arriba
    const direccion = new THREE.Vector3(0.38, 0.18, 1).normalize();
    const posicion = objetivo.clone().addScaledVector(direccion, distancia);
    return { objetivo, posicion, distancia, radio: esfera.radius, tamano };
  }

  /** Lleva la cámara al encuadre (con transición suave si `animado`). */
  function encuadrar(encuadre, animado) {
    moverCamara(encuadre.posicion, encuadre.objetivo, animado);
  }

  /** Mueve cámara y punto de mira (con transición suave si `animado`). */
  function moverCamara(posicion, objetivo, animado = true) {
    const { camara, controles } = motor;
    if (!animado || sinMovimiento()) {
      controles.target.copy(objetivo);
      camara.position.copy(posicion);
      motor.animarCamara(null);
      controles.update();
      return;
    }
    const desde = camara.position.clone();
    const hasta = posicion.clone();
    const mirarDesde = controles.target.clone();
    const mirarHasta = objetivo.clone();
    let t = 0;
    motor.animarCamara((dt) => {
      t = Math.min(1, t + dt / 0.8);
      const k = 1 - Math.pow(1 - t, 3); // desaceleración suave
      controles.target.lerpVectors(mirarDesde, mirarHasta, k);
      camara.position.lerpVectors(desde, hasta, k);
      if (t >= 1) motor.animarCamara(null);
    });
  }

  /** Acerca (factor < 1) o aleja (factor > 1) la cámara, dentro de los límites. */
  function zoom(factor) {
    if (!motor || !modeloActual) return;
    const { camara, controles, THREE } = motor;
    controles.autoRotate = false;
    gesto?.classList.add('visor3d__gesto--oculto');
    const dir = camara.position.clone().sub(controles.target);
    const d = THREE.MathUtils.clamp(dir.length() * factor, controles.minDistance, controles.maxDistance);
    moverCamara(controles.target.clone().addScaledVector(dir.normalize(), d), controles.target.clone());
  }

  /** Doble toque: lleva el punto de mira al detalle tocado y se acerca. */
  function enfocarPunto(x, y) {
    if (!motor || !modeloActual) return;
    const { THREE, camara, controles, renderer } = motor;
    const r = renderer.domElement.getBoundingClientRect();
    const raton = new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    const rayo = new THREE.Raycaster();
    rayo.setFromCamera(raton, camara);
    const [impacto] = rayo.intersectObject(modeloActual.objeto, true);
    if (!impacto) return;
    controles.autoRotate = false;
    gesto?.classList.add('visor3d__gesto--oculto');
    const dir = camara.position.clone().sub(controles.target).normalize();
    const d = Math.max(controles.minDistance, modeloActual.encuadre.distancia * 0.45);
    moverCamara(impacto.point.clone().addScaledVector(dir, d), impacto.point.clone());
  }

  /** Ajusta luces, sombra y límites de zoom al tamaño del modelo. */
  function prepararEscena(encuadre) {
    const { suelo, luzPrincipal, luzRelleno, controles } = motor;
    const r = encuadre.radio;
    suelo.scale.setScalar(r * 2.2);
    luzPrincipal.position.set(r * 1.4, r * 2.4, r * 1.8);
    luzPrincipal.target.position.copy(encuadre.objetivo);
    const s = luzPrincipal.shadow.camera;
    s.left = s.bottom = -r * 1.5;
    s.right = s.top = r * 1.5;
    s.near = 0.1;
    s.far = r * 8;
    s.updateProjectionMatrix();
    luzRelleno.position.set(-r * 2, r, -r);
    controles.minDistance = r * 0.3;
    controles.maxDistance = encuadre.distancia * 2;
  }

  /** Pestañas para elegir entre varios modelos (p. ej., Comedia / Drama). */
  function dibujarSelector(modelos, activo) {
    selector.replaceChildren();
    selector.hidden = modelos.length < 2;
    modelos.forEach((m) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'visor3d__opcion';
      b.textContent = m.etiqueta ?? m.titulo;
      b.setAttribute('aria-pressed', String(m.id === activo));
      b.addEventListener('click', () => {
        if (m.id === modeloActual?.id) return;
        bus.dispatchEvent(new CustomEvent('visor3d:modelo', { detail: { id: m.id } }));
        mostrarModelo(m);
      });
      selector.append(b);
    });
  }

  /** Carga y muestra un modelo dentro del visor ya abierto. */
  async function mostrarModelo(modelo3d) {
    const miSolicitud = ++solicitud;
    [...selector.children].forEach((b, i) => b.setAttribute('aria-pressed', String(listaModelos[i]?.id === modelo3d.id)));
    titulo.textContent = modelo3d.titulo;
    const d = modelo3d.dimensiones;
    medidas.textContent = d ? `${d.ancho} × ${d.alto} × ${d.fondo} m` : '';
    cargaTexto.textContent = 'Cargando modelo…';
    estado('cargando');
    if (motor) limpiarMarcas();

    try {
      await iniciarMotor();
    } catch (e) {
      console.error('[visor3d] No se pudo iniciar Three.js', e);
      return estado('error', 'No fue posible iniciar el visor 3D. Revisa tu conexión a internet o prueba con otro navegador.');
    }
    if (miSolicitud !== solicitud) return;

    const { escena, renderer, controles } = motor;
    motor.ajustarTamano();

    let grupo;
    try {
      grupo = await cargarModelo(modelo3d.src, (p) => {
        cargaTexto.textContent = `Cargando modelo… ${Math.round(p * 100)} %`;
      });
    } catch (e) {
      console.error('[visor3d] No se pudo cargar el modelo', modelo3d.src, e);
      return estado('error', 'No fue posible cargar el modelo 3D.');
    }
    if (miSolicitud !== solicitud) return;

    if (modeloActual) escena.remove(modeloActual.objeto);
    escena.add(grupo);
    const encuadre = calcularEncuadre(grupo);
    modeloActual = { id: modelo3d.id, src: modelo3d.src, objeto: grupo, encuadre };
    prepararEscena(encuadre);
    grupo.updateMatrixWorld(true);
    crearMarcas(modelo3d, grupo);

    // Entrada: la cámara se acerca desde más lejos y gira lentamente
    const inicio = encuadre.objetivo.clone().add(
      encuadre.posicion.clone().sub(encuadre.objetivo).multiplyScalar(1.6).applyAxisAngle(new motor.THREE.Vector3(0, 1, 0), -0.6)
    );
    motor.camara.position.copy(sinMovimiento() ? encuadre.posicion : inicio);
    controles.autoRotate = !sinMovimiento();
    encuadrar(encuadre, true);

    renderer.setAnimationLoop(motor.bucle);
    estado('listo');
  }

  let listaModelos = [];

  // ---------- API pública ----------
  return {
    /**
     * Abre el visor con una lista de modelos (data/elementos.js) y
     * muestra el indicado por `idActivo` (o el primero).
     */
    abrir(modelos, idActivo) {
      listaModelos = modelos;
      const modelo = modelos.find((m) => m.id === idActivo) ?? modelos[0];
      abierto = true;
      raiz.hidden = false;
      requestAnimationFrame(() => raiz.classList.add('visor3d--abierto'));
      pista.textContent = esTactil()
        ? '1 dedo: girar · 2 dedos: acercar · Doble toque: detalle'
        : 'Arrastra: girar · Rueda: acercar · Doble clic: detalle';
      gesto?.classList.remove('visor3d__gesto--oculto');
      dibujarSelector(modelos, modelo.id);
      btnVolver.focus({ preventScroll: true });
      return mostrarModelo(modelo);
    },

    /** Cierra el visor y detiene el dibujo (los modelos quedan en memoria). */
    cerrar() {
      if (!abierto) return;
      abierto = false;
      solicitud++;
      if (motor) limpiarMarcas();
      motor?.renderer.setAnimationLoop(null);
      raiz.classList.remove('visor3d--abierto');
      const alTerminar = () => { if (!abierto) raiz.hidden = true; };
      raiz.addEventListener('transitionend', alTerminar, { once: true });
      setTimeout(alTerminar, 450);
    },

    estaAbierto: () => abierto,

    /** Estado para pruebas automáticas: posición de la cámara y distancia. */
    diagnostico() {
      if (!motor || !modeloActual) return null;
      const { camara, controles } = motor;
      return {
        modelo: modeloActual.id,
        distancia: camara.position.distanceTo(controles.target),
        azimut: controles.getAzimuthalAngle(),
        polar: controles.getPolarAngle(),
        marcas: marcas.lista.map((m) => ({ ancla: m.punto.ancla, oculta: m.oculta, visible: !m.boton.hidden && marcas.visibles })),
        tarjeta: marcas.activa,
      };
    },
  };
}
