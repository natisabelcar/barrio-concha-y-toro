# Ménsula del Teatro Carrera, versión 2 (modelado procedural en Blender).
# Uso: python3 mensula.py -- <bufon|femenino|conjunto> <salida.glb>
# Coordenadas Blender: X ancho, Y fondo (muro en y=0, frente hacia -Y), Z alto.
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix

args = sys.argv[sys.argv.index('--') + 1:]
TIPO, SALIDA = args[0], args[1]
import os
ORIG = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'models', 'originales') + os.sep

W = 0.46          # ancho de una ménsula
H = 1.75          # alto total
RAIL = 0.035      # banda de borde
COLOR = (0x8f / 255, 0x8a / 255, 0x75 / 255)  # gris verdoso oliva medido en la foto (sRGB)

def srgb2lin(c):
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)

def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def material():
    m = bpy.data.materials.get('Pintura_fachada')
    if m: return m
    m = bpy.data.materials.new('Pintura_fachada')
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*srgb2lin(COLOR), 1)
    b.inputs['Roughness'].default_value = 0.45
    m.use_backface_culling = True
    # AO horneado por vértice (atributo de color) multiplicado sobre el color base
    attr = m.node_tree.nodes.new('ShaderNodeVertexColor'); attr.layer_name = 'Col'
    mix = m.node_tree.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'
    mix.inputs['Factor'].default_value = 1.0
    mix.inputs[6].default_value = (*srgb2lin(COLOR), 1)
    m.node_tree.links.new(attr.outputs['Color'], mix.inputs[7])
    m.node_tree.links.new(mix.outputs[2], b.inputs['Base Color'])
    return m

def obj_de_bm(nombre, bm):
    me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(o)
    return o

def activar(o):
    for x in bpy.context.selected_objects: x.select_set(False)
    bpy.context.view_layer.objects.active = o; o.select_set(True)

def unir(nombre, objs):
    objs = [o for o in objs if o]
    activar(objs[0])
    for o in objs[1:]: o.select_set(True)
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = nombre; o.data.name = nombre
    return o

def biselar(o, ancho=0.006, seg=2):
    m = o.modifiers.new('b', 'BEVEL'); m.width = ancho; m.segments = seg; m.limit_method = 'ANGLE'
    activar(o); bpy.ops.object.modifier_apply(modifier='b')

def caja(nombre, x0, x1, y0, y1, z0, z1, bis=0.008):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(x1 - x0, y1 - y0, z1 - z0), verts=bm.verts)
    bmesh.ops.translate(bm, vec=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), verts=bm.verts)
    o = obj_de_bm(nombre, bm)
    if bis: biselar(o, bis)
    return o

def esfera(nombre, c, r, esc=(1, 1, 1), seg=20):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2 + 2, radius=r)
    bmesh.ops.scale(bm, vec=esc, verts=bm.verts); bmesh.ops.translate(bm, vec=c, verts=bm.verts)
    return obj_de_bm(nombre, bm)

def cilindro(nombre, c, r, alto, eje='Z', seg=40, r2=None, mod=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=alto)
    if mod:  # modulación radial (gallones)
        for v in bm.verts:
            a = math.atan2(v.co.y, v.co.x); rr = math.hypot(v.co.x, v.co.y)
            if rr > 1e-5:
                k = mod(a); v.co.x *= k; v.co.y *= k
    if eje == 'X': bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, 'Y'))
    if eje == 'Y': bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, 'X'))
    bmesh.ops.translate(bm, vec=c, verts=bm.verts)
    return obj_de_bm(nombre, bm)

def medio(o, lado='front'):
    """Corta la mitad trasera (y>0) para que la pieza quede adosada al muro."""
    bm = bmesh.new(); bm.from_mesh(o.data)
    r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, 1, 0), clear_outer=True)
    bmesh.ops.contextual_create(bm, geom=[e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)])
    bm.to_mesh(o.data); bm.free()
    return o

def tubo(nombre, pts, r, cerrado=False):
    cu = bpy.data.curves.new(nombre, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3
    cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, c in zip(sp.points, pts): p.co = (*c, 1)
    sp.use_cyclic_u = cerrado
    o = bpy.data.objects.new(nombre, cu); bpy.context.collection.objects.link(o)
    activar(o); bpy.ops.object.convert(target='MESH')
    return bpy.context.view_layer.objects.active

def espiral(nombre, centro, plano, r0, r1, vueltas, grosor, sentido=1):
    """Espiral en relieve. plano='X' -> en el plano YZ (caras laterales); 'Y' -> plano XZ (frente)."""
    pts = []; n = int(90 * vueltas)
    for i in range(n + 1):
        t = i / n; a = sentido * 2 * math.pi * vueltas * t + math.pi / 2; r = r0 + (r1 - r0) * t
        u, v = r * math.cos(a), r * math.sin(a)
        if plano == 'X': pts.append((centro[0], centro[1] + u, centro[2] + v))
        else: pts.append((centro[0] + u, centro[1], centro[2] + v))
    return tubo(nombre, pts, grosor)

# ---------------- PERFIL DE LA CONSOLA ----------------
# Frente del cuerpo (y negativo) en función de la altura z. Curva en S: arriba proyecta,
# baja retrocediendo y en la base vuelve a salir hacia el rodillo.
PERFIL = [(0.43, -0.27), (0.50, -0.25), (0.58, -0.20), (0.66, -0.155), (0.74, -0.13), (0.84, -0.14),
          (0.95, -0.19), (1.08, -0.26), (1.22, -0.33), (1.35, -0.38), (1.45, -0.40), (1.55, -0.40)]

def yfrente(z):
    for (z0, y0), (z1, y1) in zip(PERFIL, PERFIL[1:]):
        if z0 <= z <= z1:
            t = (z - z0) / (z1 - z0); t = t * t * (3 - 2 * t)
            return y0 + (y1 - y0) * t
    return PERFIL[0][1] if z < PERFIL[0][0] else PERFIL[-1][1]

def perfil_denso(z0=0.43, z1=1.55, n=60, off=0.0):
    return [(z0 + (z1 - z0) * i / n, yfrente(z0 + (z1 - z0) * i / n) - off) for i in range(n + 1)]

def extruir_perfil(nombre, x0, x1, pts_frente, y_atras=0.0):
    bm = bmesh.new()
    poly = [(z, y) for z, y in pts_frente] + [(pts_frente[-1][0], y_atras), (pts_frente[0][0], y_atras)]
    vs = [bm.verts.new((x0, y, z)) for z, y in poly]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    nv = [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=(x1 - x0, 0, 0), verts=nv)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return obj_de_bm(nombre, bm)

def mensula(dx, cara):
    partes = {}
    # 1. Cuerpo y banda de borde (perfil en S)
    cuerpo = extruir_perfil('cuerpo', -W / 2 + 0.01, W / 2 - 0.01, perfil_denso())
    biselar(cuerpo, 0.01, 3)
    rails = []
    for s in (-1, 1):
        x0, x1 = (-W / 2, -W / 2 + RAIL) if s < 0 else (W / 2 - RAIL, W / 2)
        r = extruir_perfil('rail', x0, x1, perfil_denso(off=0.022), y_atras=0.0)
        biselar(r, 0.007, 2); rails.append(r)
    # escamas en la cara frontal, entre las bandas
    esc = []
    fila, z = 0, 0.99
    while z > 0.66:
        n = 4 if fila % 2 == 0 else 3
        paso = (W - 2 * RAIL - 0.02) / 4
        for i in range(n):
            x = (i - (n - 1) / 2) * paso
            y = yfrente(z)
            pend = (yfrente(z + 0.01) - yfrente(z - 0.01)) / 0.02
            o = esfera('escama', (0, 0, 0), 1, esc=(paso * 0.54, 0.016, 0.05), seg=16)
            o.rotation_euler = (math.atan(pend), 0, 0); o.location = (x, y + 0.004, z)
            esc.append(o)
        z -= 0.062; fila += 1
    # volutas laterales (espiral grande arriba, pequeña abajo)
    vol = []
    for s in (-1, 1):
        xs = s * (W / 2 + 0.006)
        vol.append(espiral('vol', (xs, -0.17, 1.20), 'X', 0.135, 0.03, 2.2, 0.016, sentido=-s))
        vol.append(esfera('disco', (xs, -0.17, 1.20), 0.04, esc=(0.45, 1, 1)))
        vol.append(espiral('vol2', (xs, -0.15, 0.58), 'X', 0.07, 0.015, 1.6, 0.011, sentido=s))
    partes['Perfil_consola_voluta'] = unir('Perfil_consola_voluta', rails + vol)
    partes['Cuerpo_escamado'] = unir('Cuerpo_escamado', [cuerpo] + esc)

    # 2. Ábaco con rosetas (frente y lados)
    ab = [caja('abaco', -W / 2 - 0.015, W / 2 + 0.015, -0.40, 0.0, 1.55, 1.72, 0.01),
          caja('cornisa', -W / 2 - 0.03, W / 2 + 0.03, -0.43, 0.0, 1.70, 1.75, 0.008),
          caja('filete', -W / 2 - 0.005, W / 2 + 0.005, -0.385, 0.0, 1.53, 1.56, 0.005)]
    # marco rehundido del frente
    fx0, fx1, fz0, fz1, yf = -0.19, 0.19, 1.585, 1.685, -0.40
    for (a, b, c, d) in [(fx0, fx1, fz1, fz1 + 0.015), (fx0, fx1, fz0 - 0.015, fz0), (fx0 - 0.015, fx0, fz0 - 0.015, fz1 + 0.015), (fx1, fx1 + 0.015, fz0 - 0.015, fz1 + 0.015)]:
        ab.append(caja('marco', a, b, yf - 0.012, yf + 0.01, c, d, 0.003))
    def roseta(c, eje):
        rr = [cilindro('ros', c, 0.04, 0.018, eje=eje, seg=32)]
        off = Vector((0, -0.012, 0)) if eje == 'Y' else Vector((0.012 * (1 if c[0] > 0 else -1), 0, 0))
        rr.append(esfera('boton', Vector(c) + off, 0.018, seg=16))
        return rr
    for x in (-0.09, 0.09): ab += roseta((x, yf - 0.006, 1.635), 'Y')
    for s in (-1, 1):
        for y in (-0.12, -0.28): ab += roseta((s * (W / 2 + 0.02), y, 1.635), 'X')
    partes['Abaco_rosetas'] = unir('Abaco_rosetas', ab)

    # 3. Palmeta y rodillo con gallones
    pr = []
    gal = lambda a: 1 + 0.07 * max(0, math.cos(14 * a)) ** 0.6
    pr.append(cilindro('rodillo', (0, -0.255, 0.50), 0.075, W - 0.06, eje='X', seg=112, mod=gal))
    for s in (-1, 1):
        pr.append(cilindro('tapa', (s * (W / 2 - 0.02), -0.255, 0.50), 0.08, 0.02, eje='X', seg=40))
        pr.append(espiral('esp_rod', (s * (W / 2 - 0.008), -0.255, 0.50), 'X', 0.07, 0.012, 1.5, 0.009, sentido=s))
    for i in range(7):  # palmeta en abanico sobre el rodillo
        a = math.radians(-66 + i * 22)
        L = 0.13 if i in (2, 3, 4) else 0.10
        o = esfera('hoja', (0, 0, 0), 1, esc=(0.022, 0.014, L / 2), seg=14)
        o.rotation_euler = (math.radians(12), a, 0)
        o.location = (math.sin(a) * L * 0.45, yfrente(0.60) - 0.012, 0.575 + math.cos(a) * L * 0.45)
        pr.append(o)
    pr.append(esfera('nudo', (0, yfrente(0.575) - 0.02, 0.575), 0.026))
    partes['Palmeta_rodillo'] = unir('Palmeta_rodillo', pr)

    # 4. Pinjante escalonado (dado + tres volúmenes + botón)
    pj = [caja('dado', -W / 2 + 0.005, W / 2 - 0.005, -0.30, 0.0, 0.30, 0.43, 0.012),
          caja('moldura', -W / 2 - 0.01, W / 2 + 0.01, -0.315, 0.0, 0.39, 0.415, 0.006)]
    # media rueda frontal (eje hacia el frente) con anillos escalonados y botón central
    for r, y1 in [(0.205, -0.22), (0.16, -0.255), (0.105, -0.285), (0.06, -0.30)]:
        c = cilindro('anillo', (0, y1 / 2, 0.30), r, -y1, eje='Y', seg=72)
        bm = bmesh.new(); bm.from_mesh(c.data)
        res = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0.30), plane_no=(0, 0, 1), clear_outer=True)
        bmesh.ops.contextual_create(bm, geom=[e for e in res['geom_cut'] if isinstance(e, bmesh.types.BMEdge)])
        bm.to_mesh(c.data); bm.free()
        pj.append(c)
    pj.append(esfera('boton_pinjante', (0, -0.30, 0.255), 0.045))
    pinj = unir('Pinjante_escalonado', pj)
    partes['Pinjante_escalonado'] = pinj

    # 5. Mascarón (cara reutilizada del modelo anterior, con más relieve) + tocado + collar
    src = ORIG + ('Mensula_mascaron_bufon_1.glb' if cara == 'bufon' else 'Mensula_mascaron_rostro_femenino_1.glb')
    antes = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=src)
    nuevos = [o for o in bpy.data.objects if o not in antes]
    cab = next(o for o in nuevos if o.name.startswith('Cabeza'))
    for o in nuevos:
        if o is not cab: bpy.data.objects.remove(o, do_unlink=True)
    activar(cab); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    cab.parent = None
    # cara anterior: y -0.258..0.015, z 0.845..1.193 -> más profunda y adelantada
    S = 1.34 if cara != 'bufon' else 1.22
    me = cab.data
    for v in me.vertices:
        p = v.co
        p.x *= S; p.z = (p.z - 1.02) * S + 1.28; p.y = (p.y - 0.015) * S * (1.15 if cara == 'bufon' else 1.0) - 0.17
    cab.data.materials.clear()
    # quitar el cuello del modelo anterior (queda bajo el collar)
    bm = bmesh.new(); bm.from_mesh(cab.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 1.28 - (0.14 if cara == 'bufon' else 0.135)), plane_no=(0, 0, -1), clear_outer=True)
    bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(cab.data); bm.free()
    cab.name = 'Mascaron'; cab.data.name = 'Mascaron'
    partes['Mascaron'] = cab
    zc = 1.28  # centro aproximado de la cara
    toc, col = [], []
    if cara == 'bufon':
        # gorro ajustado con tres esferas dentro del ancho
        g = esfera('gorro', (0, -0.40, zc + 0.105), 0.15, esc=(1.02, 0.78, 0.62), seg=32); toc.append(medio(g) if False else g)
        for x, z, yy in [(-0.15, zc + 0.085, -0.44), (0.15, zc + 0.085, -0.44), (0, zc + 0.205, -0.46)]:
            toc.append(esfera('cascabel', (x, yy, z), 0.036, seg=20))
        # gola plisada: toro achatado con pliegues radiales, solo mitad frontal
        bm = bmesh.new(); nu, nv = 120, 16; R, r0 = 0.135, 0.055
        filas = []
        for i in range(nu + 1):
            a = math.pi * 0.98 + math.pi * 1.04 * i / nu
            k = 1 + 0.28 * math.cos(22 * a)
            fila = []
            for j in range(nv):
                b = 2 * math.pi * j / nv
                rr = r0 * k
                x = (R + rr * math.cos(b)) * math.cos(a)
                y = (R + rr * math.cos(b)) * math.sin(a) * 0.8
                z = rr * math.sin(b) * 0.55
                fila.append(bm.verts.new((x, y, z)))
            filas.append(fila)
        for i in range(nu):
            for j in range(nv):
                bm.faces.new((filas[i][j], filas[i + 1][j], filas[i + 1][(j + 1) % nv], filas[i][(j + 1) % nv]))
        bmesh.ops.contextual_create(bm, geom=[e for e in bm.edges if e.is_boundary and all(v in filas[0] for v in e.verts)])
        bmesh.ops.contextual_create(bm, geom=[e for e in bm.edges if e.is_boundary and all(v in filas[-1] for v in e.verts)])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bmesh.ops.translate(bm, vec=(0, -0.33, zc - 0.17), verts=bm.verts)
        col.append(obj_de_bm('gola', bm))
    else:
        # cabello listado que cae a ambos lados de la cara hasta el collar
        for sd in (-1, 1):
            for k in range(4):
                pts = []
                for i in range(15):
                    t = i / 14
                    a = math.radians(70 - 125 * t)
                    rr = 0.148 + 0.016 * k
                    pts.append((sd * (rr * math.cos(a) * 0.92 + 0.008 * math.sin(t * 9 + k)), -0.40 + 0.022 * k, zc + 0.01 + rr * math.sin(a) * 1.05))
                toc.append(tubo('mechon', pts, 0.019 - 0.002 * k))
        # collar de perlas y puntas con cascabeles, dentro del ancho
        for i in range(11):
            a = math.pi + math.pi * (i + 0.5) / 11
            col.append(esfera('perla', (0.14 * math.cos(a), -0.36 + 0.09 * math.sin(a), zc - 0.16), 0.018, seg=12))
        for i in range(5):
            a = math.radians(-50 + i * 25)
            base = Vector((math.sin(a) * 0.11, -0.45 + abs(math.sin(a)) * 0.06, zc - 0.185))
            tip = base + Vector((math.sin(a) * 0.06, -0.03, -0.12 + abs(math.sin(a)) * 0.03))
            bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=10, radius1=0.04, radius2=0.004, depth=(tip - base).length)
            bmesh.ops.scale(bm, vec=(1, 0.35, 1), verts=bm.verts)
            d = (tip - base).normalized(); q = Vector((0, 0, 1)).rotation_difference(d)
            bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=q.to_matrix())
            bmesh.ops.translate(bm, vec=(base + tip) / 2, verts=bm.verts)
            col.append(obj_de_bm('punta', bm))
            col.append(esfera('cascabel', tip + d * 0.015, 0.024, seg=14))
    partes['Tocado'] = unir('Tocado', toc)
    partes['Collar'] = unir('Collar', col)

    for o in partes.values():
        o.location.x += dx
    return partes

def acanto(nombre):
    """Panel central de hoja de acanto colgante entre las dos ménsulas (Conjunto)."""
    pz = []
    prof = lambda t: -0.075 - 0.06 * math.sin(min(1, t * 1.1) * math.pi * 0.85)
    pts = [(0, prof(i / 24), 1.50 - 0.78 * i / 24) for i in range(25)]
    pz.append(tubo('nervio', pts, 0.022))
    for k in range(6):  # foliolos lobulados que se curvan hacia afuera
        t = 0.08 + k * 0.14; z = 1.50 - 0.78 * t
        ancho = 0.11 * (1 - 0.55 * t)
        for s_ in (-1, 1):
            for j in range(3):
                o = esfera('lobulo', (0, 0, 0), 1, esc=(ancho * 0.42, 0.016, 0.034 - 0.006 * j), seg=14)
                o.rotation_euler = (math.radians(-15), s_ * math.radians(28 + 18 * j), 0)
                o.location = (s_ * (0.02 + ancho * (0.3 + 0.3 * j)), prof(t) + 0.012 + 0.012 * j, z - 0.025 * j)
                pz.append(o)
            pz.append(esfera('punta', (s_ * (0.03 + ancho * 1.05), prof(t) + 0.02, z - 0.07), 0.012, seg=10))
    pz.append(espiral('remate', (0, -0.14, 0.68), 'Y', 0.055, 0.012, 1.6, 0.012))
    pz.append(caja('fondo', -0.13, 0.13, -0.05, 0.0, 0.62, 1.55, 0.01))
    return unir(nombre, pz)

def hornear_ao(objs):
    for o in objs:
        activar(o)
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
        if not o.data.color_attributes.get('Col'):
            o.data.color_attributes.new('Col', 'BYTE_COLOR', 'POINT')
        o.data.color_attributes.active_color = o.data.color_attributes['Col']
        bpy.ops.object.mode_set(mode='VERTEX_PAINT')
        bpy.ops.paint.vertex_color_dirt(blur_strength=1.0, blur_iterations=2, clean_angle=180, dirt_angle=60, dirt_only=True)
        bpy.ops.object.mode_set(mode='OBJECT')
        # suavizar el AO para que quede en 0.55..1
        ca = o.data.color_attributes['Col']
        vals = sorted(d.color[0] for d in ca.data); hi = vals[int(len(vals) * 0.9)] or 1
        for d in ca.data:
            v = 0.62 + 0.38 * min(1, d.color[0] / hi); d.color = (v, v, v, 1)

def hotspot(nombre, pos):
    e = bpy.data.objects.new(nombre, None); e.location = pos; bpy.context.collection.objects.link(e); return e

limpiar()
mat = material()
todos = []
if TIPO in ('bufon', 'femenino'):
    p = mensula(0, TIPO)
    todos = list(p.values())
elif TIPO == 'conjunto':
    sep = 0.34
    a = mensula(-sep, 'bufon'); b = mensula(sep, 'femenino')
    for k, o in a.items(): o.name = k + '_comedia'
    for k, o in b.items(): o.name = k + '_drama'
    todos = list(a.values()) + list(b.values()) + [acanto('Panel_acanto')]
for o in todos:
    o.data.materials.clear(); o.data.materials.append(mat)
hornear_ao(todos)

# Centrar: origen en el centro de la caja envolvente
import functools
mn = Vector((1e9,) * 3); mx = Vector((-1e9,) * 3)
for o in todos:
    for v in o.data.vertices:
        w = o.matrix_world @ v.co
        mn = Vector(map(min, mn, w)); mx = Vector(map(max, mx, w))
c = (mn + mx) / 2
print('DIM', [round(x, 3) for x in (mx - mn)])
for o in todos:
    o.location -= c

# Puntos de anclaje de los indicadores (en coordenadas del modelo ya centrado)
if TIPO in ('bufon', 'femenino'):
    hs = {'hs_1_abaco': (0.0, -0.41, 1.635), 'hs_2_anclaje': (W / 2, -0.05, 1.0),
          'hs_3_tocado': (0.13, -0.42, 1.44 if TIPO == 'bufon' else 1.40), 'hs_4_mascaron': (0.0, -0.50, 1.30),
          'hs_5_collar': (0.10, -0.43, 1.16), 'hs_6_escamas': (0.0, -0.185, 0.88),
          'hs_7_voluta': (W / 2 + 0.02, -0.17, 1.20), 'hs_8_rodillo': (0.0, -0.335, 0.52),
          'hs_9_pinjante': (0.0, -0.31, 0.21)}
    for k, p in hs.items():
        e = hotspot(k, Vector(p) - c)
else:
    hs = {'hs_1_mascaron_comedia': (-0.34, -0.50, 1.30), 'hs_2_mascaron_drama': (0.34, -0.50, 1.30),
          'hs_3_acanto': (0.0, -0.17, 1.10), 'hs_4_abaco': (-0.34, -0.41, 1.635), 'hs_5_pinjante': (0.34, -0.31, 0.21)}
    for k, p in hs.items():
        hotspot(k, Vector(p) - c)

bpy.ops.export_scene.gltf(filepath=SALIDA, export_format='GLB', export_apply=True, export_yup=True,
                          export_vertex_color='ACTIVE', export_all_vertex_colors=False)
print('OK', SALIDA)
