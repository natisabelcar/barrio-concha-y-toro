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
tramos = [('pilar', 0.42), ('bal', 8), ('pilar', 0.62), ('bal', 12), ('pilar', 0.62), ('bal', 8), ('pilar', 0.42)]
largo = sum(v if t == 'pilar' else v * PASO for t, v in tramos)
x = -largo / 2
yb = -VUELO + 0.16   # eje de la balaustrada
z_base = Z_LOSA + LOSA_E
crema, oliva = [], []
pilares = []
for t, v in tramos:
    if t == 'pilar':
        crema.append(caja(x, x + v, yb - 0.15, 0.0, z_base, z_base + 0.86, 0.012))
        # panel rehundido en la cara frontal del pilar (marco)
        crema.append(caja(x + 0.05, x + v - 0.05, yb - 0.165, yb - 0.15, z_base + 0.16, z_base + 0.72, 0.004))
        pilares.append((x, x + v)); x += v
    else:
        L = v * PASO
        crema.append(caja(x, x + L, yb - 0.10, 0.0, z_base, z_base + 0.12, 0.01))          # zócalo
        for i in range(v):
            crema.append(balaustre(x + PASO * (i + 0.5), yb, z_base + 0.12))
        crema.append(caja(x, x + L, yb - 0.11, 0.0, z_base + 0.74, z_base + 0.80, 0.01))   # pasamanos
        x += L
# pasamanos corrido y cornisa del antepecho
crema.append(caja(-largo / 2 - 0.02, largo / 2 + 0.02, yb - 0.19, 0.0, z_base + 0.86, z_base + 0.94, 0.015))
crema.append(caja(-largo / 2 - 0.035, largo / 2 + 0.035, yb - 0.21, 0.0, z_base + 0.94, z_base + 0.97, 0.01))
# losa (pintada) con moldura en el canto
oliva.append(caja(-largo / 2 - 0.10, largo / 2 + 0.10, -VUELO, 0.0, Z_LOSA, Z_LOSA + LOSA_E, 0.015))
oliva.append(caja(-largo / 2 - 0.13, largo / 2 + 0.13, -VUELO - 0.03, 0.0, Z_LOSA + LOSA_E - 0.06, Z_LOSA + LOSA_E, 0.01))
oliva.append(caja(-largo / 2 - 0.06, largo / 2 + 0.06, -VUELO + 0.04, 0.0, Z_LOSA - 0.05, Z_LOSA, 0.01))
# muro de fondo con vanos (contexto)
muro = [caja(-largo / 2 - 0.1, largo / 2 + 0.1, 0.0, 0.12, Z_LOSA - 0.05, z_base + 2.0, 0)]
vanos = []
for cx in (-(largo / 2 - 0.42 - 4 * PASO), 0.0, (largo / 2 - 0.42 - 4 * PASO)):
    vanos.append(caja(cx - 0.55, cx + 0.55, -0.005, 0.02, z_base, z_base + 1.8, 0))

objs = [unir('Balaustrada', crema, M_CREMA), unir('Losa_balcon', oliva, M_OLIVA),
        unir('Muro_contexto', muro, M_CREMA), unir('Vanos_contexto', vanos, M_VANO)]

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
p0 = pilares[2]
hs = {'hs_1_losa': (-1.2, -VUELO - 0.03, Z_LOSA + 0.12), 'hs_2_balaustre': (-largo / 2 + 0.42 + 3.5 * PASO, yb - 0.07, z_base + 0.40),
      'hs_3_pilar': ((p0[0] + p0[1]) / 2, yb - 0.17, z_base + 0.45), 'hs_4_pasamanos': (0.6, yb - 0.2, z_base + 0.9),
      'hs_5_zocalo': (0.2, yb - 0.1, z_base + 0.06)}
for k, p in hs.items():
    e = bpy.data.objects.new(k, None); e.location = Vector(p) - c; bpy.context.collection.objects.link(e)
bpy.ops.export_scene.gltf(filepath=SALIDA, export_format='GLB', export_yup=True, export_vertex_color='ACTIVE')
print('OK')
