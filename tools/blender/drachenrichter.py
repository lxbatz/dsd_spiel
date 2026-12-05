# Drachenrichter als Blender-Modell (nach Herrn Richters Skizzen in Grafik/).
# Aufruf ohne Oberfläche:
#   blender -b -P tools/blender/drachenrichter.py -- <ausgabe.glb> [vorschau.png]
# Koordinaten wie im Spiel: x = Seite, y = oben, z = vorn (Blick nach +z). Ursprung zwischen den Füßen.
import bpy, bmesh, math, sys
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
AUS = args[0] if args else "drachenrichter.glb"
VORSCHAU = args[1] if len(args) > 1 else None

bpy.ops.wm.read_factory_settings(use_empty=True)
szene = bpy.context.scene

def P(x, y, z):                      # Spielkoordinaten -> Blender (z oben, -y vorn)
    return Vector((x, -z, y))

# ---------- Materialien ----------
def material(name, farbe, rau=0.6, metall=0.0, leucht=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    f = tuple(int(farbe[i:i + 2], 16) / 255 for i in (1, 3, 5))
    b.inputs["Base Color"].default_value = (*[c ** 2.2 for c in f], 1)
    b.inputs["Roughness"].default_value = rau
    b.inputs["Metallic"].default_value = metall
    if leucht:
        b.inputs["Emission Color"].default_value = (*[c ** 2.2 for c in f], 1)
        b.inputs["Emission Strength"].default_value = leucht
    return m

M = {
    "haut": material("Haut", "#a8322a", 0.55),
    "dunkel": material("Dunkel", "#76221e", 0.6),
    "bauch": material("Bauch", "#e0a860", 0.5),
    "membran": material("Flughaut", "#c85038", 0.8),
    "horn": material("Horn", "#3a2a28", 0.4),
    "zahn": material("Zahn", "#f2ead6", 0.25),
    "auge": material("Auge", "#ffd23a", 0.3, leucht=4.0),
    "maul": material("Maul", "#3a0e10", 0.7),
    "zunge": material("Zunge", "#e05a6a", 0.4),
}

def objekt(name, bm, mat, eltern=None, glatt=True):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = glatt
    o = bpy.data.objects.new(name, me)
    szene.collection.objects.link(o)
    o.data.materials.append(M[mat])
    if eltern: o.parent = eltern
    return o

def leer(name, pos, eltern=None):
    o = bpy.data.objects.new(name, None)
    szene.collection.objects.link(o)
    o.location = pos
    if eltern: o.parent = eltern; o.location = pos - welt_pos(eltern)
    return o

def welt_pos(o):
    p = Vector(o.location)
    while o.parent: o = o.parent; p += o.location
    return p

def modifikatoren_anwenden(o):
    bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)

# ---------- Skin-Körper: Punkte mit Radien, Blender rundet sie zu einer glatten Haut ----------
def skinkoerper(name, punkte, kanten, mat, eltern=None, stufen=2):
    bm = bmesh.new()
    schicht = bm.verts.layers.skin.verify()
    vs = [bm.verts.new(P(*p[:3])) for p in punkte]
    for a, b in kanten: bm.edges.new((vs[a], vs[b]))
    for v, p in zip(vs, punkte):
        rx, rz = (p[3], p[4]) if len(p) > 4 else (p[3], p[3])
        v[schicht].radius = (rx, rz)
        v[schicht].use_root = v is vs[0]
    o = objekt(name, bm, mat)
    o.modifiers.new("Skin", "SKIN")
    s = o.modifiers.new("Glatt", "SUBSURF"); s.levels = stufen; s.render_levels = stufen
    modifikatoren_anwenden(o)
    for p in o.data.polygons: p.use_smooth = True
    if eltern: o.parent = eltern; o.location -= welt_pos(eltern)
    return o

def kasten(name, mitte, groesse, mat, eltern=None, kante=0.03, drehung=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        v.co = Vector((v.co.x * groesse[0], -v.co.z * groesse[2], v.co.y * groesse[1]))
    o = objekt(name, bm, mat, glatt=False)
    o.location = P(*mitte)
    o.rotation_euler = (drehung[0], -drehung[2], drehung[1])
    if kante:
        b = o.modifiers.new("Fase", "BEVEL"); b.width = kante; b.segments = 3
        modifikatoren_anwenden(o)
        for p in o.data.polygons: p.use_smooth = True
        o.data.shade_smooth() if hasattr(o.data, "shade_smooth") else None
    if eltern: o.parent = eltern; o.location -= welt_pos(eltern)
    return o

def kegel(name, a, b, r, mat, eltern=None, seg=8):
    A, B = P(*a), P(*b)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=0, depth=(B - A).length)
    o = objekt(name, bm, mat)
    o.location = (A + B) / 2
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference((B - A).normalized())
    if eltern: o.parent = eltern; o.location -= welt_pos(eltern)
    return o

def kugel(name, mitte, r, mat, eltern=None):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1)
    for v in bm.verts: v.co = Vector((v.co.x * r[0], v.co.y * r[2], v.co.z * r[1]))
    o = objekt(name, bm, mat)
    o.location = P(*mitte)
    if eltern: o.parent = eltern; o.location -= welt_pos(eltern)
    return o

def platte(name, umriss, dicke, mat, eltern=None, glatt=True):
    """Fläche aus Punkten (Spielkoordinaten) mit Dicke – für Ohren und Flughaut."""
    bm = bmesh.new()
    vs = [bm.verts.new(P(*p)) for p in umriss]
    bm.faces.new(vs)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    o = objekt(name, bm, mat, glatt=glatt)
    s = o.modifiers.new("Dicke", "SOLIDIFY"); s.thickness = dicke; s.offset = 0
    modifikatoren_anwenden(o)
    if eltern: o.parent = eltern; o.location -= welt_pos(eltern)
    return o

# ---------- Aufbau ----------
wurzel = leer("Drachenrichter", Vector((0, 0, 0)))
ober = leer("Oberkoerper", P(0, 1.1, -0.05), wurzel)

# Rumpf: eiförmiger Bauch, Brust, Hals bis zur Drosselgrube (eine durchgehende Haut)
rumpf = [
    (0, 1.05, -0.1, 0.62, 0.58),   # 0 Becken
    (0, 1.55, 0.0, 0.8, 0.72),     # 1 Bauch (Ei, breiteste Stelle)
    (0, 2.1, 0.05, 0.72, 0.62),    # 2 Brust
    (0, 2.55, 0.12, 0.5, 0.45),    # 3 Schultern
    (0, 2.95, 0.25, 0.32, 0.32),   # 4 Hals unten
    (0, 3.4, 0.42, 0.28, 0.28),    # 5 Hals Mitte
    (0, 3.75, 0.62, 0.26, 0.26),   # 6 Hals oben
]
skinkoerper("Rumpf", rumpf, [(i, i + 1) for i in range(len(rumpf) - 1)], "haut", ober)

# Bauchplatten auf dem Ei
for i in range(7):
    y = 1.15 + i * 0.22
    ey = (y - 1.55) / 0.95
    z = 0.74 * math.sqrt(max(0.05, 1 - ey * ey)) + 0.02
    kasten(f"Bauchplatte{i}", (0, y, z), (0.62 - abs(ey) * 0.3, 0.17, 0.07), "bauch", ober, 0.025, (-0.35 * ey, 0, 0))
for i in range(4):
    kasten(f"Halsplatte{i}", (0, 2.75 + i * 0.27, 0.42 + i * 0.12), (0.32, 0.15, 0.06), "bauch", ober, 0.02, (-0.45, 0, 0))
# Rückenstacheln
for i in range(6):
    y = 1.4 + i * 0.3
    kegel(f"Rueckenstachel{i}", (0, y, -0.55 + i * 0.07), (0, y + 0.2, -0.85 + i * 0.07), 0.08, "horn", ober, 6)

# Beine: kräftige Oberschenkel, Fersengelenk nach hinten, Krallenfüße
for s, seite in ((-1, "L"), (1, "R")):
    huefte = leer(f"Huefte{seite}", P(s * 0.55, 1.05, -0.05), wurzel)
    x = s * 0.6
    bein = [(x, 1.1, 0.0, 0.42), (x, 0.75, 0.38, 0.26), (x, 0.3, -0.12, 0.13), (x, 0.08, 0.18, 0.11), (x, 0.06, 0.3, 0.12)]
    skinkoerper(f"Bein{seite}", bein, [(0, 1), (1, 2), (2, 3), (3, 4)], "haut", huefte)
    for k in (-1, 0, 1):
        zx = x + k * 0.13
        skinkoerper(f"Zeh{seite}{k}", [(zx, 0.07, 0.25, 0.07), (zx + k * 0.05, 0.05, 0.52, 0.055)], [(0, 1)], "haut", huefte, 1)
        kegel(f"Fusskralle{seite}{k}", (zx + k * 0.05, 0.05, 0.54), (zx + k * 0.06, 0.0, 0.74), 0.05, "zahn", huefte)
    kegel(f"Sporn{seite}", (x, 0.1, 0.0), (x, 0.03, -0.22), 0.045, "zahn", huefte)

# Arme mit Krallen (Schulter und Ellbogen als eigene Gelenke)
for s, seite in ((-1, "L"), (1, "R")):
    schulter = leer(f"Schulter{seite}", P(s * 0.5, 2.4, 0.25), ober)
    x = s * 0.58
    skinkoerper(f"Oberarm{seite}", [(s * 0.32, 2.45, 0.2, 0.24), (x, 2.0, 0.5, 0.12)], [(0, 1)], "haut", schulter)
    ellbogen = leer(f"Ellbogen{seite}", P(x, 2.0, 0.5), schulter)
    skinkoerper(f"Unterarm{seite}", [(x, 2.0, 0.5, 0.12), (x, 1.78, 0.9, 0.1), (x, 1.74, 1.0, 0.12)], [(0, 1), (1, 2)], "haut", ellbogen)
    for k in (-1, 0, 1):
        kegel(f"Handkralle{seite}{k}", (x + k * 0.07, 1.72, 1.06), (x + k * 0.09, 1.58, 1.22), 0.035, "zahn", ellbogen)

# Schweif: Röhre, die erst nach unten und dann wieder nach oben geht, am Ende ein spitzer Kegel
schweif = [(0, 1.0, -0.6, 0.34)]
for i in range(1, 11):
    t = i / 10
    schweif.append((0.25 * math.sin(t * 3.0), 1.0 - 0.75 * math.sin(t * 2.2) + 0.7 * t * t, -0.6 - t * 3.2, 0.34 * (1 - t) + 0.05))
skinkoerper("Schweif", schweif, [(i, i + 1) for i in range(10)], "haut", wurzel)
for i in range(1, 9):
    x, y, z, r = schweif[i]
    kegel(f"Schweifstachel{i}", (x, y + r * 0.8, z), (x, y + r + 0.15, z - 0.12), 0.05 + r * 0.1, "horn", wurzel, 6)
ex, ey, ez, _ = schweif[-1]
kegel("Schweifspitze", (ex, ey, ez), (ex + 0.05, ey + 0.08, ez - 0.55), 0.2, "horn", wurzel, 4)

# Flügel: Armknochen, Finger, Flughaut mit gebogenem Rand
for s, seite in ((-1, "L"), (1, "R")):
    wp = (s * 0.38, 2.85, -0.53)
    fl = leer(f"Fluegel{seite}", P(*wp), ober)
    def w(p): return (wp[0] + s * p[0], wp[1] + p[1], wp[2] + p[2])
    e, h = w((0.75, 0.55, -0.35)), w((1.55, 0.95, -0.55))
    finger = [w((2.55, 1.35, -0.85)), w((2.75, 0.35, -0.95)), w((2.2, -0.55, -0.85)), w((1.25, -0.95, -0.6))]
    skinkoerper(f"Fluegelarm{seite}", [(*wp, 0.11), (*e, 0.08), (*h, 0.065)], [(0, 1), (1, 2)], "dunkel", fl)
    for j, f in enumerate(finger):
        skinkoerper(f"Finger{seite}{j}", [(*h, 0.045), (*f, 0.018)], [(0, 1)], "dunkel", fl, 1)
    kegel(f"Daumenkralle{seite}", h, (h[0] + s * 0.05, h[1] + 0.3, h[2] + 0.1), 0.06, "horn", fl)
    rand = [wp, e, h, finger[0]]
    for a, b in zip(finger, finger[1:]):          # Bogen zwischen den Fingerspitzen
        m = [(a[k] + b[k]) / 2 for k in range(3)]
        rand.append(tuple(m[k] * 0.8 + h[k] * 0.2 for k in range(3)))
        rand.append(b)
    rand += [w((0.7, -0.75, -0.42)), w((0.15, -0.65, -0.25))]
    platte(f"Flughaut{seite}", rand, 0.025, "membran", fl, glatt=False)

# ---------- Kopf ----------
kp = (0, 3.85, 0.95)
kopf = leer("Kopf", P(*kp), ober)
def k(p, f=1.25): return (kp[0] + p[0] * f, kp[1] + p[1] * f, kp[2] + p[2] * f)
def kg(g, f=1.25): return tuple(v * f for v in g)
# Grundkonstruktion: liegender Zylinder als Schädel, darauf die Schädelplatte
skinkoerper("Schaedel", [(*k((-0.3, 0.1, -0.05)), 0.4, 0.42), (*k((0.3, 0.1, -0.05)), 0.4, 0.42)], [(0, 1)], "haut", kopf, 1)
kasten("Schaedelplatte", k((0, 0.3, 0.0)), kg((0.6, 0.2, 0.6)), "haut", kopf, 0.06, (0.08, 0, 0))
kasten("Stirnplatte", k((0, 0.42, -0.1)), kg((0.42, 0.06, 0.4)), "dunkel", kopf, 0.025, (0.2, 0, 0))
# Schnauze: langer Kasten, Oberseite aus drei Platten, Vorderseite eigene Platte
kasten("Schnauze", k((0, 0.06, 0.55)), kg((0.48, 0.3, 0.88)), "haut", kopf, 0.06)
for i in range(3):
    kasten(f"Nasenplatte{i}", k((0, 0.23, 0.3 + i * 0.25)), kg((0.48 - i * 0.02, 0.07, 0.23)), "dunkel" if i % 2 == 0 else "haut", kopf, 0.025, (-0.06, 0, 0))
kasten("Nasenfront", k((0, 0.06, 0.99)), kg((0.47, 0.32, 0.06)), "dunkel", kopf, 0.02)
for s in (-1, 1):   # Nasenlöcher als Tropfen
    kugel(f"Nasenloch{s}", k((s * 0.12, 0.13, 1.02)), kg((0.06, 0.075, 0.03)), "maul", kopf)
kasten("Gaumen", k((0, -0.1, 0.55)), kg((0.4, 0.05, 0.8)), "maul", kopf, 0)
for s in (-1, 1):
    for i in range(5):
        z = 0.3 + i * 0.14
        kegel(f"Zahn_oben{s}{i}", k((s * 0.2, -0.08, z)), k((s * 0.2, -0.2 - (i % 2) * 0.03, z + 0.01)), 0.035, "zahn", kopf, 6)
    kegel(f"Fangzahn_oben{s}", k((s * 0.17, -0.06, 0.93)), k((s * 0.15, -0.34, 0.96)), 0.05, "zahn", kopf)
    # dreieckige, glühende Augen in einer Mulde, darüber wütende Brauen
    kasten(f"Augenhoehle{s}", k((s * 0.27, 0.19, 0.27)), kg((0.08, 0.16, 0.24)), "maul", kopf, 0.02, (0, s * 0.35, 0))
    platte(f"Auge{s}", [k((s * 0.31, 0.25, 0.2)), k((s * 0.31, 0.25, 0.36)), k((s * 0.31, 0.13, 0.25))], 0.03, "auge", kopf, glatt=False)
    kasten(f"Braue{s}", k((s * 0.23, 0.35, 0.27)), kg((0.27, 0.08, 0.2)), "dunkel", kopf, 0.025, (0, s * 0.15, s * 0.42))
for i in range(3):
    kegel(f"Kopfstachel{i}", k((0, 0.38 - i * 0.05, -0.2 - i * 0.14)), k((0, 0.58 - i * 0.07, -0.36 - i * 0.16)), 0.06, "horn", kopf, 5)

# Unterkiefer: Baggerschaufel, Drehachse hinten (eigenes Gelenk)
kiefer = leer("Kiefer", P(*k((0, -0.1, -0.1))), kopf)
kasten("Kieferboden", k((0, -0.18, 0.5)), kg((0.44, 0.08, 0.98)), "haut", kiefer, 0.03)
for s in (-1, 1):
    kasten(f"Kieferwand{s}", k((s * 0.205, -0.1, 0.5)), kg((0.05, 0.16, 0.9)), "haut", kiefer, 0.02)
kasten("Kinn", k((0, -0.12, 0.98)), kg((0.44, 0.15, 0.06)), "dunkel", kiefer, 0.02)
kasten("Kehle", k((0, -0.23, 0.45)), kg((0.34, 0.03, 0.8)), "bauch", kiefer, 0.01)
kugel("Zunge", k((0, -0.1, 0.48)), kg((0.12, 0.035, 0.36)), "zunge", kiefer)
for s in (-1, 1):
    for i in range(4):
        z = 0.26 + i * 0.16
        kegel(f"Zahn_unten{s}{i}", k((s * 0.19, -0.04, z)), k((s * 0.19, 0.07 + (i % 2) * 0.03, z)), 0.032, "zahn", kiefer, 6)
    kegel(f"Fangzahn_unten{s}", k((s * 0.15, -0.04, 0.93)), k((s * 0.14, 0.14, 0.95)), 0.045, "zahn", kiefer)

# Ohren: rundes Pflaster als Basis, S-förmige Fläche mit kräftiger Vorderkante, eigenes Gelenk (Tür)
for s, seite in ((-1, "L"), (1, "R")):
    bp = k((s * 0.36, 0.3, -0.14))
    skinkoerper(f"Ohrpflaster{seite}", [(bp[0] - s * 0.06, *bp[1:], 0.16), (bp[0] + s * 0.04, *bp[1:], 0.15)], [(0, 1)], "dunkel", kopf, 1)
    ohr = leer(f"Ohr{seite}", P(*bp), kopf)
    def o(dy, dz, dx=0): return (bp[0] + s * (0.05 + dx), bp[1] + dy, bp[2] + dz)
    umriss = [o(0, 0.14), o(0.35, 0.3, 0.05), o(0.75, 0.22, 0.1), o(1.1, 0.02, 0.16), o(1.35, -0.3, 0.2),
              o(1.1, -0.42, 0.16), o(0.8, -0.38, 0.1), o(0.55, -0.55, 0.06), o(0.25, -0.5, 0.02), o(0, -0.16)]
    platte(f"Ohrhaut{seite}", umriss, 0.035, "membran", ohr)
    skinkoerper(f"Ohrkante{seite}", [(*o(0, 0.14), 0.06), (*o(0.4, 0.3, 0.05), 0.05), (*o(0.85, 0.18, 0.12), 0.04), (*o(1.36, -0.3, 0.2), 0.018)], [(0, 1), (1, 2), (2, 3)], "dunkel", ohr, 1)
    ohr.rotation_euler = (0, s * 0.5, s * 0.15)   # nach außen gekippt, leicht nach hinten

# ---------- Ausgabe ----------
for ob in szene.objects:
    if ob.type == "MESH":
        ob.data.validate()
tris = 0
for ob in szene.objects:
    if ob.type == "MESH":
        ob.data.calc_loop_triangles(); tris += len(ob.data.loop_triangles)
print("Objekte:", len([o for o in szene.objects if o.type == "MESH"]), "Dreiecke:", tris)

bpy.ops.export_scene.gltf(filepath=AUS, export_format="GLB", export_apply=True, export_yup=True)

if VORSCHAU:
    kiefer.rotation_euler = (0.45, 0, 0)   # nur für das Bild: Maul offen (im Spiel bewegt es der Code)
    bpy.ops.object.camera_add(location=(5.6, -7.2, 4.4))
    cam = bpy.context.object
    cam.data.lens = 40
    ziel = bpy.data.objects.new("Ziel", None); szene.collection.objects.link(ziel); ziel.location = (0, -0.3, 2.5)
    c = cam.constraints.new("TRACK_TO"); c.target = ziel; c.track_axis = "TRACK_NEGATIVE_Z"; c.up_axis = "UP_Y"
    szene.camera = cam
    bpy.ops.object.light_add(type="SUN", rotation=(0.8, 0.2, 0.6)); bpy.context.object.data.energy = 3.5
    bpy.ops.object.light_add(type="AREA", location=(-5, -4, 5)); bpy.context.object.data.energy = 400
    welt = bpy.data.worlds.new("Himmel"); szene.world = welt; welt.use_nodes = True
    welt.node_tree.nodes["Background"].inputs[0].default_value = (0.55, 0.62, 0.75, 1)
    welt.node_tree.nodes["Background"].inputs[1].default_value = 0.6
    szene.render.engine = "CYCLES"; szene.cycles.samples = 64; szene.cycles.use_denoising = False; szene.cycles.device = "CPU"
    szene.render.resolution_x, szene.render.resolution_y = 1000, 1000
    szene.render.filepath = VORSCHAU
    bpy.ops.render.render(write_still=True)
