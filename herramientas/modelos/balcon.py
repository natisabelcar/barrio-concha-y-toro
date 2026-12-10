# Balcón corrido del Teatro Carrera (versión 2), según fotografías de la fachada.
# Uso: python3 balcon.py -- <salida.glb>
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix
SALIDA = sys.argv[sys.argv.index('--') + 1]

def srgb2lin(c):
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)

bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(nombre, hexa, rough):
    m = bpy.data.materials.new(nombre); m.use_nodes = True; m.use_backface_culling = True
    col = tuple(int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5))
    b = m.node_tree.nodes['Principled BSDF']
    attr = m.node_tree.nodes.new('ShaderNodeVertexColor'); attr.layer_name = 'Col'
    mix = m.node_tree.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'
    mix.inputs['Factor'].default_value = 1.0; mix.inputs[6].default_value = (*srgb2lin(col), 1)
    m.node_tree.links.new(attr.outputs['Color'], mix.inputs[7]); m.node_tree.links.new(mix.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    return m

M_CREMA = mat('Piedra_artificial_crema', '#c8bda5', 0.7)   # balaustrada (tono medido en la foto)
M_OLIVA = mat('Pintura_fachada', '#8f8a75', 0.45)          # losa pintada como la planta baja
M_VANO = mat('Vano_oscuro', '#2b2824', 0.9)

def obj_de_bm(nombre, bm):
    me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(o); return o

def activar(o):
    for x in bpy.context.selected_objects: x.select_set(False)
    bpy.context.view_layer.objects.active = o; o.select_set(True)

def unir(nombre, objs, m):
    activar(objs[0])
    for o in objs[1:]: o.select_set(True)
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = nombre; o.data.name = nombre
    o.data.materials.clear(); o.data.materials.append(m); return o

def caja(x0, x1, y0, y1, z0, z1, bis=0.01):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(x1 - x0, y1 - y0, z1 - z0), verts=bm.verts)
    bmesh.ops.translate(bm, vec=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), verts=bm.verts)
    o = obj_de_bm('caja', bm)
    if bis:
        m = o.modifiers.new('b', 'BEVEL'); m.width = bis; m.segments = 2
        activar(o); bpy.ops.object.modifier_apply(modifier='b')
    return o

# perfil torneado del balaustre (radio, altura) desde la base al capitel
PERFIL_BAL = [(0.0, 0.0), (0.055, 0.0), (0.055, 0.05), (0.045, 0.06), (0.048, 0.075), (0.040, 0.085),
              (0.062, 0.14), (0.070, 0.20), (0.064, 0.26), (0.048, 0.31), (0.030, 0.36), (0.026, 0.40),
              (0.038, 0.415), (0.026, 0.43), (0.030, 0.47), (0.040, 0.515), (0.034, 0.545), (0.040, 0.56),
              (0.055, 0.57), (0.055, 0.62), (0.0, 0.62)]

def balaustre(x, y, z0):
    bm = bmesh.new()
    vs = [bm.verts.new((r, 0, h)) for r, h in PERFIL_BAL]
    es = [bm.edges.new((a, b)) for a, b in zip(vs, vs[1:])]
    bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), angle=2 * math.pi, steps=24, use_merge=True)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.translate(bm, vec=(x, y, z0), verts=bm.verts)
    return obj_de_bm('balaustre', bm)

# Medidas (m): losa con vuelo de 0,90; antepecho de 1,00; tramos 8 + 12 + 8 balaustres (según la foto frontal)
PASO, VUELO, Z_LOSA = 0.15, 0.90, 0.0
LOSA_E = 0.24
# Tramos: tótem de remate · 8 balaustres · pilar · 12 · pilar · 8 · tótem (según las fotos)
tramos = [('totem', 0.62), ('bal', 8), ('pilar', 0.62), ('bal', 12), ('pilar', 0.62), ('bal', 8), ('totem', 0.62)]
largo = sum(v if t != 'bal' else v * PASO for t, v in tramos)
x = -largo / 2
yb = -VUELO + 0.16   # eje de la balaustrada
z_base = Z_LOSA + LOSA_E
H_ANT = 0.94         # alto del antepecho
crema, oliva, madera, vidrio = [], [], [], []
pilares, centros, totems = [], [], []

def esfera(c, r, esc=(1, 1, 1), seg=12):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2 + 2, radius=r)
    bmesh.ops.scale(bm, vec=esc, verts=bm.verts); bmesh.ops.translate(bm, vec=c, verts=bm.verts)
    return obj_de_bm('esf', bm)

def abanico(cx, y, cz, r, lado):
    """Medio abanico en relieve (nervios radiales), lado = -1 izquierda / 1 derecha."""
    piezas = []
    for k in range(7):
        a = math.radians(10 + k * 24) if lado > 0 else math.radians(170 - k * 24)
        o = esfera((0, 0, 0), 1, esc=(r * 0.5, 0.018, 0.022))
        o.rotation_euler = (0, -a, 0); o.location = (cx + math.cos(a) * r * 0.5, y, cz + math.sin(a) * r * 0.5)
        piezas.append(o)
    piezas.append(esfera((cx, y - 0.01, cz), 0.03))
    return piezas

def greñas(cx, y, z0, z1, ancho):
    """Racimo de hojas colgantes superpuestas (las 'greñas' del tótem)."""
    piezas = []; fila = 0; z = z1 - 0.03
    while z > z0:
        n = 2 if fila % 2 == 0 else 1
        for i in range(n):
            xx = cx + (i - (n - 1) / 2) * ancho * 0.5
            piezas.append(esfera((xx, y, z), 1, esc=(ancho * 0.28, 0.02, 0.045)))
        z -= 0.045; fila += 1
    return piezas

for t, v in tramos:
    if t in ('pilar', 'totem'):
        alto = H_ANT if t == 'pilar' else 1.30
        y0 = yb - 0.15 if t == 'pilar' else yb - 0.18
        y1 = yb + 0.13 if t == 'pilar' else 0.0          # el tótem cierra el costado del balcón
        crema.append(caja(x, x + v, y0, y1, z_base, z_base + alto, 0.012))
        if t == 'pilar':
            crema.append(caja(x + 0.07, x + v - 0.07, y0 - 0.012, y0, z_base + 0.16, z_base + 0.72, 0.004))
            pilares.append((x, x + v))
        else:
            cx = x + v / 2; yf = y0
            crema.append(caja(x - 0.02, x + v + 0.02, y0 - 0.03, y1, z_base, z_base + 0.12, 0.01))   # basa
            crema.append(caja(x - 0.02, x + v + 0.02, y0 - 0.03, y1, z_base + alto - 0.05, z_base + alto, 0.01))
            # panel superior con relieve de abanicos
            for (a, b, c_, d) in [(cx - 0.17, cx + 0.17, 1.08, 1.10), (cx - 0.17, cx + 0.17, 0.84, 0.86), (cx - 0.19, cx - 0.17, 0.84, 1.10), (cx + 0.17, cx + 0.19, 0.84, 1.10)]:
                crema.append(caja(a, b, yf - 0.02, yf, z_base + c_, z_base + d, 0.003))
            crema += abanico(cx - 0.02, yf - 0.012, z_base + 0.92, 0.14, -1) + abanico(cx + 0.02, yf - 0.012, z_base + 0.92, 0.14, 1)
            # franjas laterales: greñas arriba y abajo, tres bandas al medio
            for xs in (x + 0.055, x + v - 0.055):
                crema.append(caja(xs - 0.05, xs + 0.05, yf - 0.03, yf, z_base + 0.18, z_base + 1.22, 0.005))
                crema += greñas(xs, yf - 0.035, z_base + 0.80, z_base + 1.20, 0.10)
                for k in range(3):
                    zz = z_base + 0.62 + k * 0.055
                    crema.append(caja(xs - 0.055, xs + 0.055, yf - 0.06, yf, zz, zz + 0.035, 0.006))
                crema += greñas(xs, yf - 0.035, z_base + 0.22, z_base + 0.58, 0.10)
            totems.append((x, x + v, yf))
        x += v
    else:
        L = v * PASO
        crema.append(caja(x, x + L, yb - 0.10, yb + 0.09, z_base, z_base + 0.12, 0.01))          # zócalo
        for i in range(v):
            crema.append(balaustre(x + PASO * (i + 0.5), yb, z_base + 0.12))
        crema.append(caja(x, x + L, yb - 0.11, yb + 0.10, z_base + 0.74, z_base + 0.80, 0.01))   # sotabanco
        centros.append((x + L / 2, L)); x += L
# pasamanos corrido (solo del ancho de la baranda: el balcón queda abierto)
crema.append(caja(-largo / 2 + 0.62, largo / 2 - 0.62, yb - 0.16, yb + 0.14, z_base + 0.80, z_base + 0.88, 0.015))
crema.append(caja(-largo / 2 + 0.62, largo / 2 - 0.62, yb - 0.18, yb + 0.16, z_base + 0.88, z_base + H_ANT, 0.01))
# losa (pintada) con moldura en el canto
oliva.append(caja(-largo / 2 - 0.10, largo / 2 + 0.10, -VUELO, 0.0, Z_LOSA, Z_LOSA + LOSA_E, 0.015))
oliva.append(caja(-largo / 2 - 0.13, largo / 2 + 0.13, -VUELO - 0.03, 0.0, Z_LOSA + LOSA_E - 0.06, Z_LOSA + LOSA_E, 0.01))
oliva.append(caja(-largo / 2 - 0.06, largo / 2 + 0.06, -VUELO + 0.04, 0.0, Z_LOSA - 0.05, Z_LOSA, 0.01))

# Muro de fondo (contexto) con ventanas-puerta de madera
Z_SUP = z_base + 2.75            # losa del nivel superior
muro = [caja(-largo / 2 - 0.1, largo / 2 + 0.1, 0.0, 0.12, Z_LOSA - 0.05, Z_SUP + 0.25, 0)]
ventanas = []
for cx, L in centros:
    w = min(1.15, L - 0.2); h = 2.25; z0 = z_base; m = 0.075
    vidrio.append(caja(cx - w / 2, cx + w / 2, -0.004, 0.01, z0, z0 + h, 0))
    madera += [caja(cx - w / 2 - m, cx - w / 2, -0.06, 0.0, z0, z0 + h + m, 0.006),        # marco
               caja(cx + w / 2, cx + w / 2 + m, -0.06, 0.0, z0, z0 + h + m, 0.006),
               caja(cx - w / 2 - m, cx + w / 2 + m, -0.06, 0.0, z0 + h, z0 + h + m, 0.006),
               caja(cx - 0.025, cx + 0.025, -0.045, 0.0, z0, z0 + h, 0.004),               # encuentro de hojas
               caja(cx - w / 2, cx + w / 2, -0.045, 0.0, z0 + 1.75, z0 + 1.80, 0.004),     # travesaño (montante)
               caja(cx - w / 2, cx + w / 2, -0.04, 0.0, z0 + 0.50, z0 + 0.55, 0.004),      # peinazo
               caja(cx - w / 2, cx + w / 2, -0.03, 0.0, z0, z0 + 0.50, 0.004)]             # tablero inferior
    for xx in (cx - w / 4, cx + w / 4):                                                     # junquillos
        madera.append(caja(xx - 0.012, xx + 0.012, -0.03, 0.0, z0 + 0.55, z0 + 1.75, 0.003))
    ventanas.append(cx)

# Escuadras Art Decó entre las ventanas, bajo el balcón del nivel superior
escuadras = []
def escuadra(cx):
    piezas = []
    for ancho, vuelo, dz in [(0.34, 0.52, 0.0), (0.24, 0.60, 0.06), (0.12, 0.66, 0.12)]:   # capas escalonadas
        bm = bmesh.new(); n = 16; zt = Z_SUP; zb = Z_SUP - 0.85 + dz
        perfil = [(zb + (zt - zb) * i / n, -vuelo * (i / n) ** 2.2) for i in range(n + 1)]
        poly = perfil + [(zt, 0.0), (zb, 0.0)]
        vs = [bm.verts.new((cx - ancho / 2, y, z)) for z, y in poly]
        f = bm.faces.new(vs); r = bmesh.ops.extrude_face_region(bm, geom=[f])
        bmesh.ops.translate(bm, vec=(ancho, 0, 0), verts=[e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        o = obj_de_bm('escuadra', bm)
        mm = o.modifiers.new('b', 'BEVEL'); mm.width = 0.008; mm.segments = 2; mm.limit_method = 'ANGLE'
        activar(o); bpy.ops.object.modifier_apply(modifier='b'); piezas.append(o)
    for k in range(3):   # estrías horizontales de remate
        zz = Z_SUP - 0.95 - k * 0.05
        piezas.append(caja(cx - 0.17 + k * 0.04, cx + 0.17 - k * 0.04, -0.05 + k * 0.012, 0.0, zz, zz + 0.03, 0.004))
    return piezas
for (a, b) in pilares:
    escuadras += escuadra((a + b) / 2)
superior = [caja(-largo / 2 + 0.3, largo / 2 - 0.3, -0.72, 0.0, Z_SUP, Z_SUP + 0.22, 0.012)]

M_MADERA = mat('Carpinteria_madera', '#6b4a31', 0.6)
M_VIDRIO = mat('Vidrio', '#2a2f33', 0.15)
objs = [unir('Balaustrada', crema, M_CREMA), unir('Losa_balcon', oliva, M_OLIVA),
        unir('Muro_contexto', muro, M_CREMA), unir('Ventanas_madera', madera, M_MADERA), unir('Vidrios', vidrio, M_VIDRIO),
        unir('Escuadras_artdeco', escuadras, M_CREMA), unir('Balcon_superior', superior, M_CREMA)]

for o in objs:
    activar(o); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    o.data.color_attributes.new('Col', 'BYTE_COLOR', 'POINT')
    o.data.color_attributes.active_color = o.data.color_attributes['Col']
    bpy.ops.object.mode_set(mode='VERTEX_PAINT')
    bpy.ops.paint.vertex_color_dirt(blur_strength=1.0, blur_iterations=2, clean_angle=180, dirt_angle=60, dirt_only=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    ca = o.data.color_attributes['Col']; vals = sorted(d.color[0] for d in ca.data); hi = vals[int(len(vals) * 0.9)] or 1
    for d in ca.data:
        v = 0.65 + 0.35 * min(1, d.color[0] / hi); d.color = (v, v, v, 1)

mn = Vector((1e9,) * 3); mx = Vector((-1e9,) * 3)
for o in objs:
    for v in o.data.vertices:
        w = o.matrix_world @ v.co; mn = Vector(map(min, mn, w)); mx = Vector(map(max, mx, w))
c = (mn + mx) / 2
print('DIM', [round(a, 3) for a in mx - mn])
for o in objs: o.location -= c
p0 = pilares[0]; t0 = totems[0]
hs = {'hs_1_losa': (-1.2, -VUELO - 0.03, Z_LOSA + 0.12), 'hs_2_balaustre': (centros[0][0], yb - 0.07, z_base + 0.40),
      'hs_3_pilar': ((p0[0] + p0[1]) / 2, yb - 0.17, z_base + 0.45), 'hs_4_pasamanos': (centros[1][0] + 0.5, yb - 0.19, z_base + 0.91),
      'hs_5_zocalo': (centros[1][0] - 0.3, yb - 0.11, z_base + 0.06), 'hs_6_totem': ((t0[0] + t0[1]) / 2, t0[2] - 0.05, z_base + 0.97),
      'hs_7_ventana': (ventanas[1] + 0.3, -0.07, z_base + 1.2), 'hs_8_escuadra': ((p0[0] + p0[1]) / 2, -0.45, Z_SUP - 0.15)}
for k, p in hs.items():
    e = bpy.data.objects.new(k, None); e.location = Vector(p) - c; bpy.context.collection.objects.link(e)
bpy.ops.export_scene.gltf(filepath=SALIDA, export_format='GLB', export_yup=True, export_vertex_color='ACTIVE')
print('OK')
