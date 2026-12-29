"""Baukasten: weiche 3D-Formen, Licht und Kamera. Vorne ist -Y, oben ist +Z."""
import bpy, math, random, os
from math import sin, cos, pi, radians
from mathutils import Vector
SPR = {}
def S(name, x0, z0, x1, z1, w=300, elev=0, samples=40, opaque=False, sun=2.5, sky=.62, skycol='#dfe8ff'):
    """Meldet ein Bild an: sichtbarer Ausschnitt in Einheiten und Breite in Pixeln."""
    def deco(f): SPR[name] = dict(f=f, b=(x0, z0, x1, z1), w=w, elev=elev, samples=samples, opaque=opaque, sun=sun, sky=sky, skycol=skycol); return f
    return deco
def lin(h, a=1):
    v = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]
    return [c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4 for c in v]+[a]
M = {}
def mat(c, rough=.42, metal=0, coat=.25, emis=0, glass=0, sss=.06, bump=0, bs=8):
    k = (c, rough, metal, coat, emis, glass, sss, bump, bs)
    if k in M: return M[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; I = b.inputs
    I['Base Color'].default_value = lin(c); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal
    I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .15; I['Transmission Weight'].default_value = glass
    if sss and not metal and not glass: I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = (.2, .1, .06)
    if emis: I['Emission Color'].default_value = lin(c); I['Emission Strength'].default_value = emis
    if bump:
        t = n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = bs; t.inputs['Detail'].default_value = 5
        g = n.nodes.new('ShaderNodeBump'); g.inputs['Strength'].default_value = bump; g.inputs['Distance'].default_value = .1
        o = n.nodes.new('ShaderNodeTexCoord'); n.links.new(o.outputs['Object'], t.inputs['Vector'])
        n.links.new(t.outputs[0], g.inputs['Height']); n.links.new(g.outputs['Normal'], I['Normal'])
    M[k] = m; return m
def mm(c, **k): return c if not isinstance(c, str) else mat(c, **k)
def fin(o, c, k, smooth=True):
    o.data.materials.append(mm(c, **k))
    if smooth and o.type == 'MESH': o.data.shade_smooth()
    return o
def ball(x, y, z, r, c, s=(1, 1, 1), rot=(0, 0, 0), **k):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, radius=r, location=(x, y, z), rotation=[radians(a) for a in rot]); o = bpy.context.object; o.scale = s; return fin(o, c, k)
def bev(o, w, seg=4): m = o.modifiers.new('b', 'BEVEL'); m.width = w; m.segments = seg; m.limit_method = 'ANGLE'; return o
def box(x, y, z, w, d, h, c, b=.08, rot=(0, 0, 0), **k):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z), rotation=[radians(a) for a in rot]); o = bpy.context.object; o.scale = (w, d, h); bpy.ops.object.transform_apply(location=False, rotation=False)
    if b: bev(o, min(b, w*.49, d*.49, h*.49))
    return fin(o, c, k)
def cyl(x, y, z, r, h, c, r2=None, b=.05, rot=(0, 0, 0), s=(1, 1, 1), v=48, **k):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2, depth=h, location=(x, y, z), rotation=[radians(a) for a in rot]); o = bpy.context.object; o.scale = s
    if b: bev(o, min(b, h*.45, r*.45), 3)
    return fin(o, c, k)
def ring(x, y, z, R, r, c, rot=(0, 0, 0), s=(1, 1, 1), **k):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=64, minor_segments=20, location=(x, y, z), rotation=[radians(a) for a in rot]); o = bpy.context.object; o.scale = s; return fin(o, c, k)
def tube(P, r, c, r2=None, bez=True, **k):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 6; cu.resolution_u = 14; cu.use_fill_caps = True
    s = cu.splines.new('NURBS' if bez and len(P) > 2 else 'POLY'); s.points.add(len(P)-1)
    for i, p in enumerate(P): s.points[i].co = (*p, 1); s.points[i].radius = 1 if r2 is None else 1+(r2/r-1)*i/(len(P)-1)
    if s.type == 'NURBS': s.use_endpoint_u = True; s.order_u = min(4, len(P))
    o = bpy.data.objects.new('t', cu); bpy.context.collection.objects.link(o); cu.materials.append(mm(c, **k))
    ball(*P[0], r, c, **k); ball(*P[-1], r2 or r, c, **k); return o
def blob(L, c, res=.07, **k):
    n = 'mb%d' % random.randrange(10**9); d = bpy.data.metaballs.new(n); o = bpy.data.objects.new(n, d); bpy.context.collection.objects.link(o); d.resolution = d.render_resolution = res; d.threshold = .3
    for x, y, z, r in L: e = d.elements.new(); e.co = (x, y, z); e.radius = r*1.45
    d.materials.append(mm(c, **k)); return o
def lathe(P, c, x=0, y=0, z=0, n=64, **k):
    V = [(r*cos(2*pi*j/n), r*sin(2*pi*j/n), h) for r, h in P for j in range(n)]; F = [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(len(P)-1) for j in range(n)]
    return mesh(V, F, c, x, y, z, **k)
def mesh(V, F, c, x=0, y=0, z=0, smooth=True, **k):
    m = bpy.data.meshes.new('m'); m.from_pydata(V, [], F); m.update(); o = bpy.data.objects.new('m', m); o.location = (x, y, z); bpy.context.collection.objects.link(o); return fin(o, c, k, smooth)
def poly(P, d, c, x=0, y=0, z=0, b=.05, **k):  # Umriss in X/Z, nach hinten extrudiert
    n = len(P); V = [(a, -d/2, h) for a, h in P]+[(a, d/2, h) for a, h in P]; F = [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)]
    o = mesh(V, F, c, x, y, z, smooth=False, **k)
    if b: bev(o, b, 3); o.data.shade_smooth()
    return o
def text(t, x, y, z, s, c, d=.03, rot=(90, 0, 0), **k):
    cu = bpy.data.curves.new('x', 'FONT'); cu.body = t; cu.size = s; cu.extrude = d; cu.bevel_depth = .012; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.offset = s*.018
    o = bpy.data.objects.new('x', cu); o.location = (x, y, z); o.rotation_euler = [radians(a) for a in rot]; bpy.context.collection.objects.link(o); cu.materials.append(mm(c, **k)); return o
def eye(x, y, z, r=.16, lx=0, lz=0, zu=False, p=.52):
    if zu: return tube([(x-r*.8, y-.02, z), (x, y-.05, z-r*.35), (x+r*.8, y-.02, z)], r*.16, '#24162e')
    ball(x, y, z, r, '#ffffff', s=(1, .55, 1.08), rough=.15, coat=1); ball(x+lx*r*.4, y-r*(.38+max(0, .5-p)*.4), z+lz*r*.4, r*p, '#1c1026', s=(1, .5, 1), rough=.08, coat=1); ball(x+lx*r*.4-r*.18, y-r*.62, z+lz*r*.4+r*.2, r*.15, '#ffffff', s=(1, .5, 1), emis=1.4)
def mund(x, y, z, w=.2, m='froh', c='#5b1f2a'):
    if m == 'auf': return ball(x, y, z, w*.62, c, s=(.85, .35, 1.1))
    d = {'froh': -.45, 'traurig': .45, 'neutral': 0}[m]*w; tube([(x-w, y, z-d*.5), (x-w*.4, y-.03, z+d*.6), (x+w*.4, y-.03, z+d*.6), (x+w, y, z-d*.5)], w*.14, c)
def braue(x, y, z, w, tilt, c='#24162e', r=.035): tube([(x-w, y, z-tilt*w), (x+w, y, z+tilt*w)], r, c)
def mensch(H, N, P, hands, feet, hemd='#2f7fe0', hose='#2f2a4a', haut='#f2b48f', haar='#5b3622', r=.42, zu=False, m='froh', lx=0, ohne=False, schuh='#ffffff', dick=.27, arm=.1, bein=.13):
    hx, hy, hz = H; tube([N, P], dick*.92, hemd, dick); ball(hx, hy, hz, r, haut, s=(1, .95, 1.05))
    if haar: ball(hx, hy+.06, hz+r*.22, r*1.04, haar, s=(1, .95, .92)); ball(hx, hy-r*.12, hz-r*.05, r*.985, haut, s=(.97, .93, .97))
    if not ohne:
        for q in (-1, 1): eye(hx+q*r*.38+lx*.1, hy-r*.93, hz+r*.05, r*.24, lx, 0, zu)
        ball(hx+lx*.12, hy-r*1.06, hz-r*.16, r*.13, haut); mund(hx+lx*.1, hy-r*.96, hz-r*.42, r*.26, m)
    for i, (a, b, c2) in enumerate(hands): q = -.3 if i else .22; tube([(N[0], N[1]+q*.5, N[2]), (a, N[1]+q, b), (c2[0], c2[1] if len(c2) > 2 else N[1]+q, c2[-1])], arm, hemd); ball(c2[0], c2[1] if len(c2) > 2 else N[1]+q, c2[-1], arm*1.35, haut)
    for i, (a, b, c2) in enumerate(feet): q = -.16 if i else .14; tube([(P[0], P[1]+q*.7, P[2]), (a, P[1]+q, b), (c2[0], P[1]+q, c2[1])], bein, hose); ball(c2[0]+.08, P[1]+q-.02, c2[1]-.03, bein*1.25, schuh, s=(1.5, .95, .8))
def gras(x0, x1, y0, y1, n, h, cols, zf=lambda x, y: 0, w=.05, seed=1):
    R = random.Random(seed)
    for c in cols:
        V, F = [], []
        for _ in range(n//len(cols)):
            x, y = R.uniform(x0, x1), R.uniform(y0, y1); z = zf(x, y); a = R.uniform(0, pi); q = h*R.uniform(.5, 1.2); dx, dy = cos(a)*w, sin(a)*w; k = R.uniform(-.5, .5)*q; i = len(V)
            V += [(x-dx, y-dy, z-.02), (x+dx, y+dy, z-.02), (x+k*.35+dx*.6, y+dy*.6, z+q*.6), (x+k*.35-dx*.6, y-dy*.6, z+q*.6), (x+k, y, z+q)]; F += [(i, i+1, i+2, i+3), (i+3, i+2, i+4)]
        mesh(V, F, c, smooth=False, rough=.7, coat=0, sss=0)
def huegel(x0, x1, y0, y1, zf, c, nx=90, ny=50, **k):
    V = [(x0+(x1-x0)*i/nx, y0+(y1-y0)*j/ny, zf(x0+(x1-x0)*i/nx, y0+(y1-y0)*j/ny)) for j in range(ny+1) for i in range(nx+1)]
    return mesh(V, [(j*(nx+1)+i, j*(nx+1)+i+1, (j+1)*(nx+1)+i+1, (j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)], c, **{**dict(rough=.85, coat=0, sss=0, bump=.3, bs=3), **k})
def baum(x, y, z, s=1, c='#3f9a4d', seed=0):
    R = random.Random(seed+int(x*10)); cyl(x, y, z+.6*s, .16*s, 1.3*s, '#7a4a30', .1*s, bump=.4)
    blob([(x+R.uniform(-.5, .5)*s, y+R.uniform(-.4, .4)*s, z+(1.5+R.uniform(0, 1.1))*s, R.uniform(.4, .62)*s) for _ in range(11)], c, .09*s, rough=.8, coat=0, bump=.9, bs=9)
def wolke(x, y, z, s=1, c='#ffffff', seed=3):
    for a, b, r in ((-1.05, -.12, .45), (-.55, .22, .62), (.12, .42, .74), (.78, .14, .56), (1.22, -.16, .38), (.1, -.1, .62), (-.55, -.18, .46), (.62, -.2, .46)): ball(x+a*s, y+random.Random(seed+a).uniform(-.12, .12)*s, z+b*s, r*s, c, rough=.95, coat=0, sss=.3)
def verlauf(y, stops, x0=-60, x1=60, z0=-20, z1=60, a=0, b=20, e=0):
    """Leuchtende Rückwand mit Farbverlauf von Höhe a bis b."""
    m = bpy.data.materials.new('v'); m.use_nodes = True; n = m.node_tree; n.nodes.clear(); o = n.nodes.new('ShaderNodeOutputMaterial'); em = n.nodes.new('ShaderNodeEmission'); ra = n.nodes.new('ShaderNodeValToRGB'); mr = n.nodes.new('ShaderNodeMapRange'); se = n.nodes.new('ShaderNodeSeparateXYZ'); g = n.nodes.new('ShaderNodeNewGeometry')
    n.links.new(g.outputs['Position'], se.inputs[0]); n.links.new(se.outputs['Z'], mr.inputs['Value']); mr.inputs['From Min'].default_value = a; mr.inputs['From Max'].default_value = b; n.links.new(mr.outputs[0], ra.inputs[0]); n.links.new(ra.outputs[0], em.inputs[0]); n.links.new(em.outputs[0], o.inputs[0])
    for i, (p, c) in enumerate(stops):
        q = ra.color_ramp.elements[i] if i < 2 else ra.color_ramp.elements.new(p); q.position = p; q.color = lin(c)
    q = bpy.data.meshes.new('v'); q.from_pydata([(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], [], [(0, 1, 2, 3)]); ob = bpy.data.objects.new('v', q); q.materials.append(m); bpy.context.collection.objects.link(ob); ob.visible_diffuse = False; ob.visible_shadow = False
def blume(x, y, z, c, s=1):
    tube([(x, y, z), (x, y, z+.22*s)], .012*s, '#3a8a3e')
    for i in range(6): ball(x+cos(i*pi/3)*.06*s, y-.02+sin(i*pi/3)*.03*s, z+.24*s+sin(i*pi/3)*.05*s, .045*s, c)
    ball(x, y-.05*s, z+.24*s, .035*s, '#ffcf33')
def leer():
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()
    for c in (bpy.data.meshes, bpy.data.curves, bpy.data.metaballs, bpy.data.lights, bpy.data.cameras, bpy.data.materials):
        for d in list(c): c.remove(d)
    M.clear()
def render(name, out, q=1.0, thr=2):
    d = SPR[name]; leer(); random.seed(7); sc = bpy.context.scene; x0, z0, x1, z1 = d['b']; W, H = x1-x0, z1-z0
    r = sc.render; r.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = max(8, int(d['samples']*q)); sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'; sc.cycles.max_bounces = 6; r.threads_mode = 'FIXED'; r.threads = thr
    r.resolution_x = int(d['w']*(q if q < 1 else 1)); r.resolution_y = round(r.resolution_x*H/W); r.resolution_percentage = 100; r.film_transparent = not d['opaque']; sc.view_settings.view_transform = 'Standard'; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
    w = sc.world or bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = lin(d['skycol']); bg.inputs[1].default_value = d['sky']
    e = radians(d['elev']); bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(W, H); cam.data.clip_end = 400
    cx, cz = (x0+x1)/2, (z0+z1)/2; cam.rotation_euler = (pi/2-e, 0, 0); cam.location = Vector((cx, 0, 0))+Vector((0, sin(e), cos(e)))*cz-Vector((0, cos(e), -sin(e)))*60
    def sun(E, rx, rz, a, c): bpy.ops.object.light_add(type='SUN', rotation=(radians(rx), 0, radians(rz))); l = bpy.context.object.data; l.energy = E; l.angle = radians(a); l.color = lin(c)[:3]
    sun(d['sun'], 48, -32, 9, '#fff1dc'); sun(d['sun']*.28, 70, 60, 40, '#ffd9ec'); sun(d['sun']*.5, -60, 25, 20, '#d5e6ff')
    d['f'](); r.filepath = f'{out}/{name}.png'; bpy.ops.render.render(write_still=True)
