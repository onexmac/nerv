# The loading film (Marcos, 23 Dec: "a new loading screen animation ... put the board at this sort of angle ... glares, has
# the gradient of the second image, a bit of noise and that line spotlight effect ... a puzzle with hops for the pieces";
# "Let's not make it a loop. Let's make a hard puzzle that ends up with the checkmate and the pawn > queen hop square"):
# the game's own board and pieces filmed in Cycles from low at the near corner, portrait. film.mjs writes the story (the
# moves from the engine, the falls from the game's physics); this one only keys it, lights it and renders it.
#   python film.py <pieces.json> <film.json> <out dir> [frame ...]     pieces.json: node film-dump.mjs <eva05 url> <pieces.json>
#   env: W H SPP, FROM TO (a stretch of frames); frames land as half-float EXR, graded by film-grade.py
import bpy, json, base64, sys, os, math
import numpy as np
from math import sin, cos, pi, radians
from mathutils import Vector, Quaternion, Matrix
DUMP, FILM, OUT = sys.argv[1:4]; ONLY = [int(a) for a in sys.argv[4:]]; film = json.load(open(FILM)); os.makedirs(OUT, exist_ok=True)
TEX = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'public', 'kit', 'red-queen', 'tex')
env = lambda k, d: float(os.environ.get(k, d))
FPS, N = film['fps'], film['N']; UP = Vector((0, 0, 1))
S = .9; FIELD, DEPTH, RAIL, RIM, T, DEEP, K = 4 * S, 5 * S, .34, .13, .36, .3, .055 / S / .5
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(env('SPP', 48)); sc.cycles.use_denoising = True
sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .03; sc.cycles.max_bounces = 5; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 3
sc.cycles.caustics_reflective = sc.cycles.caustics_refractive = False; sc.cycles.sample_clamp_indirect = 4; sc.render.use_persistent_data = True
sc.render.resolution_x, sc.render.resolution_y = int(env('W', 640)), int(env('H', 1280)); sc.render.fps = FPS
sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = env('SHUTTER', .5)
sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '16'; sc.render.image_settings.color_mode = 'RGB'
sc.frame_start, sc.frame_end = 0, N - 1
if 'CROP' in os.environ: sc.render.use_border = sc.render.use_crop_to_border = True; sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y = map(float, os.environ['CROP'].split())

# ---- materials
def mat(name, img=None, tint=(1, 1, 1), rough=.5, coat=1, coat_r=.06, spec=.3, vec=None, sat=1):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nd, ln = nt.nodes, nt.links; b = nd['Principled BSDF']
    b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = coat_r
    b.inputs['Specular IOR Level'].default_value = spec
    if not img: b.inputs['Base Color'].default_value = (*tint, 1); return m
    t = nd.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, img), check_existing=True)
    if vec: ln.new(vec(nd, ln), t.inputs['Vector'])
    x = nd.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*tint, 1)
    ln.new(t.outputs[0], x.inputs[6]); ln.new(x.outputs[2], b.inputs['Base Color']); return m
def mth(nd, ln, op, *a):
    n = nd.new('ShaderNodeMath'); n.operation = op
    for i, v in enumerate(a):
        if isinstance(v, (int, float)): n.inputs[i].default_value = v
        else: ln.new(v, n.inputs[i])
    return n.outputs[0]
def frame_uv(nd, ln):   # one plank round the frame, met on the mitres, as the live lacquer lays it (scene3d lacquer, LQ_SEAM)
    g = nd.new('ShaderNodeNewGeometry'); p, n = nd.new('ShaderNodeSeparateXYZ'), nd.new('ShaderNodeSeparateXYZ')
    ln.new(g.outputs['Position'], p.inputs[0]); ln.new(g.outputs['True Normal'], n.inputs[0]); M = lambda op, *a: mth(nd, ln, op, *a)
    X, Y, Z = p.outputs; dx = M('SUBTRACT', M('ABSOLUTE', X), FIELD / 2); dy = M('SUBTRACT', M('ABSOLUTE', Y), DEPTH / 2)
    pick = lambda c, a, b: M('ADD', M('MULTIPLY', c, a), M('MULTIPLY', M('SUBTRACT', 1, c), b))
    side = M('GREATER_THAN', dx, dy); top = M('GREATER_THAN', M('ABSOLUTE', n.outputs[2]), .5)
    u = pick(side, Y, X); v = pick(top, pick(side, M('MULTIPLY', dx, -1), M('MULTIPLY', dy, -1)), Z)
    c = nd.new('ShaderNodeCombineXYZ'); ln.new(M('MULTIPLY_ADD', u, K, .5), c.inputs[0]); ln.new(M('MULTIPLY_ADD', v, K, .5), c.inputs[1]); return c.outputs[0]
D = .86
WOOD = {'frame': mat('frame', 'sheesham-diff.webp', (D * .7,) * 3, .55, vec=frame_uv), 'dark': mat('dark', 'dark_wood-rich-diff.webp', (D,) * 3, .55),
        'light': mat('light', 'maple_board-diff.webp', (.8, .74, .64), .55), 'under': mat('under', None, (.012, .005, .002)),
        'stone': mat('stone', 'dark_wood-rich-diff.webp', (D * 1.2, D * 1.56, D * 1.49), .5), 'cloth': mat('cloth', None, (.42, .03, .022), .95, 0, spec=.1), 'felt': mat('felt', None, (.03, .085, .025), 1, 0, spec=.05)}
b = WOOD['cloth'].node_tree.nodes['Principled BSDF']; b.inputs['Sheen Weight'].default_value = .8; b.inputs['Sheen Tint'].default_value = (1, .25, .18, 1); b.inputs['Sheen Roughness'].default_value = .4
PIECE = {'box': mat('box', 'white_maple_veneer-diff.webp', (1, .80, .50), .40, .8, .10), 'ebony': mat('ebony', 'flamed_black_veneer-diff.webp', (.11, .105, .11), .28, 1, .05),
         'crimson': mat('crimson', 'maple_board-diff.webp', (.50, .030, .026), .38, 1, .06)}

# ---- the board: its frame with the red square's pocket, sixteen blocks, the wrapped red one
def link(o): sc.collection.objects.link(o); return o
def slab(rings, z0, z1, bv, m):
    cu = bpy.data.curves.new('frame', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.bevel_depth = bv; cu.bevel_resolution = 4; cu.offset = -bv
    cu.extrude = (z1 - z0) / 2 - bv
    for r in rings:
        s = cu.splines.new('POLY'); s.points.add(len(r) - 1); s.use_cyclic_u = True
        for q, (x, y) in zip(s.points, r): q.co = (x, y, 0, 1)
    o = link(bpy.data.objects.new('frame', cu)); o.location.z = (z0 + z1) / 2; cu.materials.append(m); return o
W2, D2, CR = FIELD / 2 + RAIL, DEPTH / 2 + RAIL, .22
outer = [(sx * (W2 - CR) + CR * cos(a), sy * (D2 - CR) + CR * sin(a)) for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in [radians(a0 + i * 7.5) for i in range(13)]]
yw = DEPTH / 2 - FIELD   # the king's tray: the ledge below the 4x4 is all wood
slab([outer, [(-FIELD / 2, DEPTH / 2), (FIELD / 2, DEPTH / 2), (FIELD / 2, yw), (-FIELD / 2, yw)]], -T, RIM, .035, WOOD['frame'])
at = lambda c, r: (-FIELD / 2 + (c + .5) * S, DEPTH / 2 - (r + .5) * S)
rnd = np.random.RandomState(4)
def block(c, r, m, w, bev, seg, top=0, deep=DEEP):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(*at(c, r), top - deep / 2)); o = bpy.context.object; o.scale = (w, w, deep); bpy.ops.object.transform_apply(location=False, scale=True)
    md = o.modifiers.new('b', 'BEVEL'); md.width = bev; md.segments = seg; md.harden_normals = False
    a, u0, v0, uv = rnd.uniform(-.12, .12), rnd.rand(), rnd.rand(), o.data.uv_layers.active.data
    for p in o.data.polygons:
        for li in p.loop_indices:
            x, y, z = o.data.vertices[o.data.loops[li].vertex_index].co; u, v = (y, x) if abs(p.normal.z) > .5 else (x + y, z)
            uv[li].uv = ((u * cos(a) - v * sin(a)) * K + u0, (u * sin(a) + v * cos(a)) * K + v0)
    o.data.materials.append(m); return o
TILE = {4 * r + c: block(c, r, WOOD['dark' if (r + c) % 2 else 'light'], S - .004, .006, 2) for r in range(4) for c in range(4)}
for i in film['stones']:
    for p in (o := block(i % 4, i // 4, WOOD['stone'], .83, .035, 4, .22, .22)).data.polygons: p.use_smooth = True
def keyed(o, path, f, v): setattr(o, path, v); o.keyframe_insert(path, frame=f)
# the red square goes with the king: where he lands the wrapped felt comes up through the square's place, the wood going
# down under it, and where he was it goes back (scene3d layWrapped)
moved = []
for i in {q for _, q in film['red']}:
    red = block(i % 4, i // 4, WOOD['cloth'], S - .01, .064, 8, 0); wood = TILE[i]; moved += [red, wood]
    for p in red.data.polygons: p.use_smooth = True
    zr, zw = red.location.z, wood.location.z
    for f in range(-1, N + 1):
        k = 0
        for n, (t0, q) in enumerate(film['red']):
            t1 = film['red'][n + 1][0] if n + 1 < len(film['red']) else 1e6
            if q == i: g = lambda x: (lambda s: s * s * (3 - 2 * s))(max(0, min(1, x))); k = max(k, g((f - t0) / 5) * (1 - g((f - t1) / 5)))
        for o, z in ((red, zr - .16 * (1 - k)), (wood, zw - .16 * k)): o.location.z = z; o.keyframe_insert('location', index=2, frame=f)
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, -DEEP + .01)); bpy.context.object.scale = (FIELD, DEPTH, 1); bpy.context.object.data.materials.append(WOOD['under'])

# ---- the pieces, from the live scene
dump = json.load(open(DUMP)); arr = lambda s, t, n: np.frombuffer(base64.b64decode(s), t).reshape(-1, n)
def piece(i, body, accent, name):
    root = link(bpy.data.objects.new(name, None)); root.rotation_mode = 'QUATERNION'
    for m in dump[i]['ms']:
        M = np.array(m['mat']).reshape(4, 4).T; P = np.c_[arr(m['pos'], 'f4', 3), np.ones(m['n'])] @ M.T; Nn = arr(m['nor'], 'f4', 3) @ np.linalg.inv(M[:3, :3])
        F = (arr(m['idx'], 'u4', 3) if m['idx'] else np.arange(m['n']).reshape(-1, 3)).astype(int); Nn = Nn / np.maximum(np.linalg.norm(Nn, axis=1, keepdims=True), 1e-9)
        me = bpy.data.meshes.new(name); me.from_pydata(np.c_[P[:, 0], -P[:, 2], P[:, 1]].tolist(), [], F.tolist())
        uv, l = me.uv_layers.new(), np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', l); uv.data.foreach_set('uv', arr(m['uv'], 'f4', 2)[l].ravel())
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.normals_split_custom_set_from_vertices(np.c_[Nn[:, 0], -Nn[:, 2], Nn[:, 1]].tolist())
        me.materials.append(WOOD['felt'] if m['ud'].get('felt') else PIECE[body if m['ud'].get('body') else accent])
        link(bpy.data.objects.new(name, me)).parent = root
    return root
MEN = {k: piece(i, b, a, k) for k, i, b, a in (('Q', 27, 'crimson', 'box'), ('N', 19, 'box', 'ebony'), ('R', 17, 'box', 'ebony'), ('P', 9, 'box', 'ebony'), ('b', 5, 'ebony', 'box'), ('k', 7, 'ebony', 'box'))}
for k, o in MEN.items():   # the game's y is up and its z comes toward us
    for f, (x, y, z, a, b, c, w, sx, sy, on) in enumerate(film['men'][k], -1):
        o.location = (x, -z, y); o.rotation_quaternion = (w, a, -c, b); o.scale = (sx, sx, sy)
        for ch in ('location', 'rotation_quaternion', 'scale'): o.keyframe_insert(ch, frame=f)
        for m in o.children:
            if f < 0 or on != film['men'][k][f][9]: m.hide_render = not on; m.keyframe_insert('hide_render', frame=f)

# ---- the night: a table that takes the light, the beam, the orange
bpy.ops.mesh.primitive_plane_add(size=900, location=(0, 0, -T)); bpy.context.object.data.materials.append(mat('table', None, (.032, .036, .037), .62, 0, spec=.25))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .5, .42, 1); w.node_tree.nodes['Background'].inputs[1].default_value = env('SKY', .03)
w.cycles_visibility.camera = False   # the night past the table is black
def aim(o, to): o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (Vector(to) - o.location).to_track_quat('-Z', 'Y')
def lamp(kind, name, loc, to, e, col, **k):
    l = bpy.data.lights.new(name, kind); l.energy = e; l.color = col
    for a, v in k.items(): setattr(l, a, v)
    o = link(bpy.data.objects.new(name, l)); o.location = loc; aim(o, to); return o
CAM = Vector((env('CX', 4.3), env('CY', -7.6), env('CZ', 4.05))); LOOK = Vector((env('LX', .72), env('LY', -.35), env('LZ', .38)))
# the beam: a bar of light (Marcos, 23 Dec: "Bigger fade blur of the spotlight more like a bar than a circle", at a bigger
# angle, "falling a bit lower onto the board"): one small lamp far off to the back left behind a slit, two cards close to
# it, so both edges fade over a wide band while the pieces' own shadows stay sharp. The edges are drawn where the picture
# wants them, as heights down its left and right sides, and carried out onto the board from there; they sway once a loop
beam = lamp('POINT', 'beam', (env('BX', -44), env('BY', 20), env('BZ', 27)), (0, 0, 0), env('BEAM', 400000), (.68, .85, 1), shadow_soft_size=.21)
FOV = radians(env('FOV', 45)); fwd = (LOOK - CAM).normalized(); rgt = fwd.cross(UP).normalized(); upw = rgt.cross(fwd)
def ground(x, y):   # a point of the picture (0..1, from its top left) on the board
    t = math.tan(FOV / 2); d = fwd + rgt * (2 * x - 1) * t * sc.render.resolution_x / sc.render.resolution_y + upw * (1 - 2 * y) * t
    d.z = min(d.z, -.012); return CAM - d * (CAM.z / d.z)
EDGES = {'far': (env('F0', .345), env('F1', .50), -1, env('FNEAR', .02)), 'near': (env('N0', .57), env('N1', .61), 1, env('NEAR', .16))}; cards = []
for name, (y0, y1, way, close) in EDGES.items():
    me = bpy.data.meshes.new(name); me.from_pydata([(-3000, 0, 0), (3000, 0, 0), (3000, 0, 3000), (-3000, 0, 3000)], [], [(0, 1, 2, 3)]); card = link(bpy.data.objects.new(name, me)); cards.append(card)
    card.visible_camera = card.visible_glossy = card.visible_diffuse = False; card.rotation_mode = 'QUATERNION'
    for f in range(-1, N + 1):
        sw = env('SWAY', .028) * sin(2 * pi * f / 200); a, b, L = ground(0, y0 + sw), ground(1, y1 + sw), beam.location
        out = ground(.5, (y0 + y1) / 2 + sw + .05 * way) - ground(.5, (y0 + y1) / 2 + sw)   # which side of the edge the card covers
        u = (b - a).normalized(); n = (a - L).cross(b - L).normalized(); n = n if n.dot(out) > 0 else -n
        c = L.lerp(ground(.5, (y0 + y1) / 2 + sw), close); card.rotation_quaternion = Matrix((u, n.cross(u), n)).transposed().to_quaternion(); card.location = c
        card.keyframe_insert('location', frame=f); card.keyframe_insert('rotation_quaternion', frame=f)
lamp('AREA', 'orange', (7.5, -5.2, 1.5), (1.2, -2.6, -.2), env('ORANGE', 210), (1, .33, .11), size=2.6)
# the beam's own edge on the men (Marcos, 23 Dec: "a bit of rim light in the pieces, mind the light is coming from the left"): a
# tall cold window close by on the left, a little behind them, that only the men take, their gloss most of all
rim = lamp('AREA', 'rim', (env('RX', -4.6), env('RY', 4.2), env('RZ', 3)), (.3, 0, .5), env('RIML', 14000), (.70, .87, 1), shape='RECTANGLE', size=env('RS', .7), size_y=4)
only = bpy.data.collections.new('men'); rim.light_linking.receiver_collection = only
for o in MEN.values():
    for m in o.children: only.objects.link(m)
lamp('AREA', 'moon', (-3.5, 8, 5), (0, 0, .4), env('MOON', 14), (.55, .78, 1), size=5).visible_glossy = False
for act in [o.animation_data.action for o in [*MEN.values(), *cards, *moved]]:
    for fc in (act.fcurves if hasattr(act, 'fcurves') else [c for l in act.layers for s in l.strips for bag in s.channelbags for c in bag.fcurves]):
        for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
cd = bpy.data.cameras.new('cam'); cam = link(bpy.data.objects.new('cam', cd)); sc.camera = cam; cam.location = CAM; aim(cam, LOOK); cd.sensor_fit = 'VERTICAL'; cd.angle_y = FOV
cd.dof.use_dof = True; cd.dof.focus_distance = (CAM - Vector((*at(1.5, 1.8), .5))).length; cd.dof.aperture_fstop = env('FSTOP', 1.1); cd.lens
if env('DBG', 0):
    sc.frame_set(0); dg = bpy.context.evaluated_depsgraph_get(); L = beam.location
    for px, py in ((.2, .1), (.2, .3), (.2, .55), (.5, .7), (.2, .9), (.8, .95)):
        g = ground(px, py); hit = sc.ray_cast(dg, L, (g - L).normalized()); print('DBG', px, py, [round(v, 1) for v in g], hit[4].name if hit[0] else None, round((hit[1] - L).length, 1), [round(v, 2) for v in hit[1]])
for f in (ONLY or range(int(env('FROM', 0)), int(env('TO', N)))):
    out = f'{OUT}/{f:03d}.exr'
    if os.path.exists(out) and not ONLY: continue
    sc.frame_set(f); sc.render.filepath = out; bpy.ops.render.render(write_still=True)
