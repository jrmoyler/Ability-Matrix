"""
Headless Blender 5.1 procedural sculpture builder for the Sand Djinn (shot id: djinn).

Run headless:
  "C:\\Program Files\\Blender Foundation\\Blender 5.1\\blender.exe" -b --factory-startup -P blender/build_djinn.py

Coordinate convention (Blender Z-up -> glTF export_yup=True -> Three.js Y-up):
  - Blender +X -> Three.js +X  (viewer's right; shoulderR at +0.88)
  - Blender -Y -> Three.js +Z  (FRONT facing the camera)
  - Blender +Z -> Three.js +Y  (UP)

Separate exported objects (pivots drop straight into DjinnAbility's 2-bone IK rig):
  1. DjinnTorsoHead      : origin (0,0,0) = waistPivot. Heroic muscular torso + traps + neck + head + sand-funnel tail.
  2. DjinnEyes           : origin (0,0,0) = waistPivot. Fierce glowing gold eye-slit quads seated in orbital sockets.
  3. DjinnUpperArm_L     : origin at shoulderL (-0.88, -0.02, 1.76) -> Three (-0.88, 1.76, 0.02). Bone along -Z_b, L1=1.06.
  4. DjinnUpperArm_R     : origin at shoulderR (+0.88, -0.02, 1.76) -> Three (+0.88, 1.76, 0.02). Bone along -Z_b, L1=1.06.
  5. DjinnForearmFist_L  : origin at elbowL    (-0.88, -0.02, 0.70) -> Three (-0.88, 0.70, 0.02). Bone along -Z_b, L2=1.08.
  6. DjinnForearmFist_R  : origin at elbowR    (+0.88, -0.02, 0.70) -> Three (+0.88, 0.70, 0.02). Bone along -Z_b, L2=1.08.

Vertex attributes exported on body meshes:
  - UVMap    : clean cylindrical/anatomical UVs
  - BodyMeta : FLOAT_COLOR (COLOR_0) packed as:
      R = partId / 3.0  (0=funnel, 1=torso, 2=head, 3=arms)
      G = creviceAO     (0..1, real 3D mesh concavity + anatomical muscle-valley AO)
      B = crackMask     (0..1, iconic glowing gold under-pec arch & sternum/rib cracks)
      A = hNorm         (0..1, normalized height for vertex swirl-displacement weighting)

Outputs:
  - public/models/djinn/djinn.glb
  - blender/previews/djinn.png      (hero front 3/4, arms raised pose)
  - blender/previews/djinn_slam.png (diagnostic hunched slam pose)
"""

import math
import os
import sys
import bpy
import bmesh
from mathutils import Euler, Matrix, Quaternion, Vector


# ---------------------------------------------------------------------------
# Constants & Paths (matched 1:1 with DjinnAbility.js & DjinnGeometry.js)
# ---------------------------------------------------------------------------
ARM_L1 = 1.06
ARM_L2 = 1.08

SHOULDER_X = 0.88
SHOULDER_Y_THREE = 1.76
SHOULDER_Z_THREE = 0.02  # Blender Y_b = -0.02

TARGET_TRIS_TORSO = 8800
TARGET_TRIS_UPPER = 2200
TARGET_TRIS_FOREARM = 2700

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, ".."))
GLB_OUT = os.path.join(REPO_ROOT, "public", "models", "djinn", "djinn.glb")
PREVIEW_DIR = os.path.join(REPO_ROOT, "blender", "previews")
PREVIEW_RAISED = os.path.join(PREVIEW_DIR, "djinn.png")
PREVIEW_SLAM = os.path.join(PREVIEW_DIR, "djinn_slam.png")


# ---------------------------------------------------------------------------
# Math Utilities
# ---------------------------------------------------------------------------
def clamp(x, lo, hi):
    return lo if x < lo else (hi if x > hi else x)


def lerp(a, b, t):
    return a + (b - a) * t


def smoothstep(e0, e1, x):
    d = e1 - e0
    t = clamp((x - e0) / (d if abs(d) > 1e-8 else 1e-8), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def gauss(x, center, width):
    d = (x - center) / max(width, 1e-5)
    return math.exp(-(d * d))


def gauss2(x, cx, wx, y, cy, wy):
    dx = (x - cx) / max(wx, 1e-5)
    dy = (y - cy) / max(wy, 1e-5)
    return math.exp(-(dx * dx + dy * dy))


def eval_profile(pts, s):
    if s <= pts[0][0]:
        return pts[0][1]
    if s >= pts[-1][0]:
        return pts[-1][1]
    for i in range(len(pts) - 1):
        s0, v0 = pts[i]
        s1, v1 = pts[i + 1]
        if s0 <= s <= s1:
            u = (s - s0) / max(1e-8, s1 - s0)
            su = u * u * (3.0 - 2.0 * u)
            return v0 + (v1 - v0) * su
    return pts[-1][1]


def ang_diff(a, b):
    return (a - b + math.pi) % (2.0 * math.pi) - math.pi


def three_to_blender(x, y, z):
    """Convert Three.js (Y-up, +Z front) to Blender (Z-up, -Y front)."""
    return Vector((x, -z, y))


# ---------------------------------------------------------------------------
# BMesh Organic Sculpting Primitives
# ---------------------------------------------------------------------------
def add_ellipsoid(bm, center, radii, rot_deg=(0.0, 0.0, 0.0), u_segs=20, v_segs=14):
    mat_rot = Euler(tuple(math.radians(a) for a in rot_deg), "XYZ").to_matrix().to_4x4()
    mat_scale = Matrix.Diagonal((radii[0], radii[1], radii[2], 1.0))
    mat_trans = Matrix.Translation(Vector(center))
    mat = mat_trans @ mat_rot @ mat_scale
    bmesh.ops.create_uvsphere(bm, u_segments=u_segs, v_segments=v_segs, radius=1.0, matrix=mat)


def add_superellipsoid(bm, center, radii, rot_deg=(0.0, 0.0, 0.0), power=0.72, u_segs=20, v_segs=14):
    mat_rot = Euler(tuple(math.radians(a) for a in rot_deg), "XYZ").to_matrix()
    c = Vector(center)
    rx, ry, rz = radii

    def spow(val, p):
        return math.copysign(math.pow(abs(val), p), val)

    grid = []
    for iv in range(1, v_segs):
        phi = (iv / v_segs) * math.pi - 0.5 * math.pi
        cp = math.cos(phi)
        sp = math.sin(phi)
        ring = []
        for iu in range(u_segs):
            th = (iu / u_segs) * 2.0 * math.pi
            ct = math.cos(th)
            st = math.sin(th)
            lx = spow(cp, power) * spow(ct, power) * rx
            ly = spow(cp, power) * spow(st, power) * ry
            lz = spow(sp, power) * rz
            p = c + mat_rot @ Vector((lx, ly, lz))
            ring.append(bm.verts.new(p))
        grid.append(ring)

    v_bot = bm.verts.new(c + mat_rot @ Vector((0.0, 0.0, -rz)))
    v_top = bm.verts.new(c + mat_rot @ Vector((0.0, 0.0, +rz)))

    for iu in range(u_segs):
        iun = (iu + 1) % u_segs
        bm.faces.new((v_bot, grid[0][iun], grid[0][iu]))
        bm.faces.new((v_top, grid[-1][iu], grid[-1][iun]))

    for iv in range(len(grid) - 1):
        for iu in range(u_segs):
            iun = (iu + 1) % u_segs
            bm.faces.new((grid[iv][iu], grid[iv][iun], grid[iv + 1][iun], grid[iv + 1][iu]))


def add_capsule(bm, p0, p1, r0, r1=None, segs=14, rings=6, bulge=0.0):
    if r1 is None:
        r1 = r0
    a = Vector(p0)
    b = Vector(p1)
    axis = b - a
    length = axis.length
    if length < 1e-6:
        add_ellipsoid(bm, a, (r0, r0, r0))
        return
    z_dir = axis / length
    ref = Vector((0.0, 1.0, 0.0)) if abs(z_dir.y) < 0.9 else Vector((1.0, 0.0, 0.0))
    x_dir = ref.cross(z_dir).normalized()
    y_dir = z_dir.cross(x_dir).normalized()

    n_cap = 4
    ts = []
    for k in range(1, n_cap):
        ang = (k / n_cap) * (0.5 * math.pi)
        ts.append((-math.cos(ang) * r0, math.sin(ang) * r0))
    for k in range(rings + 1):
        u = k / rings
        r_here = lerp(r0, r1, u) + bulge * math.sin(u * math.pi)
        ts.append((u * length, max(0.004, r_here)))
    for k in range(1, n_cap):
        ang = (k / n_cap) * (0.5 * math.pi)
        ts.append((length + math.sin(ang) * r1, math.cos(ang) * r1))

    grid = []
    for dist, rad in ts:
        ring = []
        base = a + z_dir * dist
        for j in range(segs):
            th = (j / segs) * 2.0 * math.pi
            pt = base + (x_dir * math.cos(th) + y_dir * math.sin(th)) * rad
            ring.append(bm.verts.new(pt))
        grid.append(ring)

    v_start = bm.verts.new(a - z_dir * r0)
    v_end = bm.verts.new(b + z_dir * r1)

    for j in range(segs):
        jn = (j + 1) % segs
        bm.faces.new((v_start, grid[0][jn], grid[0][j]))
        bm.faces.new((v_end, grid[-1][j], grid[-1][jn]))

    for i in range(len(grid) - 1):
        for j in range(segs):
            jn = (j + 1) % segs
            bm.faces.new((grid[i][j], grid[i][jn], grid[i + 1][jn], grid[i + 1][j]))


def add_closed_loft(bm, u_samples, segs, point_fn, pole_bottom=None, pole_top=None):
    """Build a watertight loft along u in [0..1] using point_fn(u, theta) -> Vector."""
    grid = []
    for u in u_samples:
        ring = []
        for j in range(segs):
            th = (j / segs) * 2.0 * math.pi
            ring.append(bm.verts.new(point_fn(u, th)))
        grid.append(ring)

    for i in range(len(grid) - 1):
        for j in range(segs):
            jn = (j + 1) % segs
            bm.faces.new((grid[i][j], grid[i][jn], grid[i + 1][jn], grid[i + 1][j]))

    if pole_bottom is None:
        pole_bottom = sum((v.co for v in grid[0]), Vector((0.0, 0.0, 0.0))) / segs
    vb = bm.verts.new(Vector(pole_bottom))
    for j in range(segs):
        jn = (j + 1) % segs
        bm.faces.new((vb, grid[0][jn], grid[0][j]))

    if pole_top is None:
        pole_top = sum((v.co for v in grid[-1]), Vector((0.0, 0.0, 0.0))) / segs
    vt = bm.verts.new(Vector(pole_top))
    for j in range(segs):
        jn = (j + 1) % segs
        bm.faces.new((vt, grid[-1][j], grid[-1][jn]))


# ---------------------------------------------------------------------------
# Remesh / Subsurf / Clean / Decimate Helpers
# ---------------------------------------------------------------------------
def make_object_from_bmesh(name, bm):
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name + "Mesh")
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def voxel_remesh_and_smooth(obj, voxel_size, smooth_iters=10, smooth_factor=0.60):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    rem = obj.modifiers.new(name="VoxelRemesh", type="REMESH")
    rem.mode = "VOXEL"
    rem.voxel_size = voxel_size
    rem.adaptivity = 0.0
    rem.use_smooth_shade = True
    bpy.ops.object.modifier_apply(modifier=rem.name)

    sm = obj.modifiers.new(name="CorrectiveSmooth", type="CORRECTIVE_SMOOTH")
    sm.factor = smooth_factor
    sm.iterations = smooth_iters
    sm.smooth_type = "SIMPLE"
    bpy.ops.object.modifier_apply(modifier=sm.name)


def decimate_and_validate(obj, target_tris, symmetry_x=False):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.triangulate(bm, faces=bm.faces, quad_method="BEAUTY", ngon_method="BEAUTY")
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()

    pre_tris = len(obj.data.polygons)
    if pre_tris > target_tris:
        ratio = clamp(target_tris / float(pre_tris), 0.04, 1.0)
        dec = obj.modifiers.new(name="Decimate", type="DECIMATE")
        dec.decimate_type = "COLLAPSE"
        dec.ratio = ratio
        dec.use_collapse_triangulate = True
        if symmetry_x:
            dec.use_symmetry = True
            dec.symmetry_axis = "X"
        bpy.ops.object.modifier_apply(modifier=dec.name)

    bm_f = bmesh.new()
    bm_f.from_mesh(obj.data)
    bmesh.ops.remove_doubles(bm_f, verts=bm_f.verts, dist=1e-5)
    bmesh.ops.dissolve_degenerate(bm_f, dist=1e-5, edges=bm_f.edges)
    bmesh.ops.triangulate(bm_f, faces=bm_f.faces, quad_method="BEAUTY", ngon_method="BEAUTY")
    bmesh.ops.recalc_face_normals(bm_f, faces=bm_f.faces)
    bm_f.to_mesh(obj.data)
    bm_f.free()

    # Ensure 100% valid mesh geometry (eliminates glTF exporter warnings!)
    obj.data.validate(verbose=False, clean_customdata=False)
    obj.data.polygons.foreach_set("use_smooth", [True] * len(obj.data.polygons))
    obj.data.update()


def compute_mesh_concavity(mesh, radius_scale=1.0):
    """Real 3D geometric concavity per vertex for dramatic sculptural dark-sand crevices."""
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.verts.ensure_lookup_table()
    bm.normal_update()

    n = len(bm.verts)
    raw = [0.0] * n
    for i, v in enumerate(bm.verts):
        nbrs = [e.other_vert(v) for e in v.link_edges]
        if not nbrs:
            continue
        avg = Vector((0.0, 0.0, 0.0))
        avg_len = 0.0
        for nb in nbrs:
            diff = nb.co - v.co
            avg += diff
            avg_len += diff.length
        avg /= len(nbrs)
        avg_len = max(avg_len / len(nbrs), 1e-4)
        conc = avg.dot(v.normal) / avg_len
        raw[i] = clamp(conc * 3.8 * radius_scale, 0.0, 1.0)

    smoothed = [0.0] * n
    for i, v in enumerate(bm.verts):
        nbrs = [e.other_vert(v) for e in v.link_edges]
        if not nbrs:
            smoothed[i] = raw[i]
            continue
        s = raw[i] * 2.0 + sum(raw[nb.index] for nb in nbrs)
        smoothed[i] = clamp(s / (2.0 + len(nbrs)), 0.0, 1.0)

    bm.free()
    return smoothed


def set_body_attributes(obj, eval_attr_fn):
    mesh = obj.data
    n_verts = len(mesh.vertices)
    concavity = compute_mesh_concavity(mesh)

    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[0])
    col_attr = mesh.color_attributes.new(name="BodyMeta", type="FLOAT_COLOR", domain="POINT")
    mesh.color_attributes.active_color = col_attr
    mesh.color_attributes.render_color_index = 0

    while len(mesh.uv_layers) > 0:
        mesh.uv_layers.remove(mesh.uv_layers[0])
    uv_layer = mesh.uv_layers.new(name="UVMap")
    mesh.uv_layers.active = uv_layer

    vert_uvs = [(0.5, 0.5)] * n_verts
    rgba_flat = [0.0] * (n_verts * 4)

    for vi, vert in enumerate(mesh.vertices):
        part_id, ana_ao, crack, h_norm, uv_u, uv_v = eval_attr_fn(vert.co, vert.normal, concavity[vi])
        ao_total = clamp(max(ana_ao, concavity[vi] * 0.80) + min(ana_ao, concavity[vi]) * 0.28, 0.0, 1.0)
        rgba_flat[vi * 4 + 0] = clamp(part_id / 3.0, 0.0, 1.0)
        rgba_flat[vi * 4 + 1] = ao_total
        rgba_flat[vi * 4 + 2] = clamp(crack, 0.0, 1.0)
        rgba_flat[vi * 4 + 3] = clamp(h_norm, 0.0, 1.0)
        vert_uvs[vi] = (uv_u, uv_v)

    col_attr.data.foreach_set("color", rgba_flat)

    uv_data = uv_layer.data
    for poly in mesh.polygons:
        for li in poly.loop_indices:
            vi = mesh.loops[li].vertex_index
            uv_data[li].uv = vert_uvs[vi]

    mesh.update()


# ---------------------------------------------------------------------------
# 1. Unified Heroic Muscular Torso + Sweeping Traps + Sleek Featureless Head
#    + Tapered Sand-Funnel Tail (ZERO lumpy balloon joints!)
# ---------------------------------------------------------------------------
# Smooth heroic silhouette profiles along Z_b = -1.05 .. +2.94
TORSO_RX_PROFILE = [
    (-1.05, 0.24),   # slender sand-funnel tail tip disappearing into floor vortex
    (-0.65, 0.34),
    (-0.20, 0.42),
    ( 0.25, 0.47),   # lower waist-to-funnel transition (smooth! no shelf!)
    ( 0.58, 0.50),   # athletic tapered waist / external obliques
    ( 0.92, 0.60),   # lower ribcage / serratus flank
    ( 1.28, 0.79),   # sweeping latissimus dorsi V-taper
    ( 1.58, 0.92),   # broad muscular chest & lats
    ( 1.80, 0.91),   # shoulder girdle width (merges seamlessly into deltoids!)
    ( 1.98, 0.72),   # broad massive trapezius sweeping smoothly up!
    ( 2.14, 0.44),   # upper trapezius collar meeting thick muscular neck
    ( 2.26, 0.235),  # strong thick columnar neck
    ( 2.38, 0.210),  # angular masculine jaw base
    ( 2.52, 0.228),  # cheek / mid-face
    ( 2.66, 0.246),  # temples / cranium widest point
    ( 2.77, 0.238),  # full rounded upper parietal dome (NO cone-head!)
    ( 2.85, 0.200),  # broad rounded skull crown curve
    ( 2.91, 0.135),
    ( 2.94, 0.060),  # smooth hemispherical crown cap
]

TORSO_RY_FRONT_PROFILE = [
    (-1.05, 0.23),
    (-0.65, 0.32),
    (-0.20, 0.38),
    ( 0.25, 0.41),
    ( 0.58, 0.40),   # lean athletic lower abs
    ( 0.92, 0.43),   # mid abs
    ( 1.25, 0.46),   # upper abs / ribcage arch
    ( 1.56, 0.57),   # thick heroic pectoralis depth
    ( 1.80, 0.47),   # upper clavicular chest
    ( 1.96, 0.34),   # sternal notch / clavicle transition
    ( 2.12, 0.25),   # front throat / SCM
    ( 2.26, 0.25),   # jaw underside
    ( 2.35, 0.295),  # bold projecting chin / jaw
    ( 2.52, 0.312),  # featureless face mask plane
    ( 2.66, 0.322),  # strong sculpted brow ridge!
    ( 2.76, 0.298),  # full rounded forehead dome!
    ( 2.85, 0.245),  # smooth hemispherical top front
    ( 2.91, 0.165),
    ( 2.94, 0.075),
]

TORSO_RY_BACK_PROFILE = [
    (-1.05, 0.23),
    (-0.65, 0.32),
    (-0.20, 0.38),
    ( 0.25, 0.39),
    ( 0.58, 0.35),   # athletic lumbar arch
    ( 0.92, 0.40),   # erector spinae / mid-back
    ( 1.32, 0.50),   # broad lats & scapulae
    ( 1.66, 0.59),   # massive upper-back hulk bulk!
    ( 1.94, 0.56),   # thick trapezius hump behind neck (iconic in f13 & f16!)
    ( 2.16, 0.41),   # trapezius flowing seamlessly into occiput!
    ( 2.34, 0.255),  # nape of neck
    ( 2.55, 0.285),  # occiput / back of skull
    ( 2.74, 0.285),  # full rounded back parietal dome!
    ( 2.85, 0.235),
    ( 2.91, 0.155),
    ( 2.94, 0.075),
]

TORSO_Y_CENTER_PROFILE = [
    (-1.05,  0.03),
    (-0.20,  0.02),
    ( 0.55,  0.03),   # slight lumbar inward curve
    ( 1.25, -0.02),
    ( 1.72, -0.04),   # chest forward
    ( 2.08, -0.04),
    ( 2.36, -0.07),   # neck/head angled slightly forward (heroic aggressive stance!)
    ( 2.66, -0.06),
    ( 2.93, -0.03),
]


def under_pec_arch_z(abs_x):
    """Exact height Z_b of the iconic glowing under-pec arch."""
    return 1.37 - 0.13 * smoothstep(0.0, 0.68, abs_x) + 0.032 * gauss(abs_x, 0.0, 0.14)


def torso_base_surface_point(z, theta):
    """
    Continuous, watertight, zero-blob heroic anatomy surface for the entire Torso+Head+Funnel!
    theta=0 is FRONT (-Y_b), theta=+pi/2 is +X_b, theta=pi is BACK (+Y_b).
    """
    sin_t = math.sin(theta)
    cos_t = math.cos(theta)
    abs_sin = abs(sin_t)
    front = max(0.0, cos_t)
    back = max(0.0, -cos_t)

    rx = eval_profile(TORSO_RX_PROFILE, z)
    ry_f = eval_profile(TORSO_RY_FRONT_PROFILE, z)
    ry_b = eval_profile(TORSO_RY_BACK_PROFILE, z)
    cy = eval_profile(TORSO_Y_CENTER_PROFILE, z)

    # Smooth athletic squaring of chest & shoulders (superellipse shape, NOT round barrel!)
    chest_sq = smoothstep(0.85, 1.35, z) * (1.0 - smoothstep(1.82, 2.15, z))
    # Jaw squaring for masculine heroic jawline
    jaw_sq = gauss(z, 2.38, 0.11) * front
    sq_pow = 1.0 - 0.16 * chest_sq - 0.14 * jaw_sq

    def spow(v, p):
        return math.copysign(math.pow(max(abs(v), 1e-6), p), v)

    ry = lerp(ry_b, ry_f, smoothstep(-0.35, 0.35, cos_t))
    cx = 0.0
    if z < 0.35:
        # Subtle organic swirling S-whip in tapered sand-funnel tail
        fv = clamp((z - (-1.05)) / 1.40, 0.0, 1.0)
        cx = 0.035 * math.sin(fv * math.pi * 1.6) * (1.0 - fv)

    x = cx + spow(sin_t, sq_pow) * rx
    y = cy - spow(cos_t, sq_pow) * ry

    # ---- Sculpted Smooth Major Anatomical Forms Directly on the Continuous Surface ----
    # 1. Broad, Sweeping Trapezius Hood (high behind neck, sloping smoothly into front clavicles!)
    if 1.78 < z < 2.36:
        # Back/sides stay fuller & taller (traps!), front dips cleanly down to reveal strong throat & jaw!
        trap_zone = smoothstep(1.78, 1.98, z) * (1.0 - smoothstep(2.14, 2.34, z))
        # Subtle dip in front suprasternal hollow (NO deep dark pit!)
        front_throat_trim = trap_zone * smoothstep(0.40, 0.95, front) * (1.0 - smoothstep(0.18, 0.52, abs_sin))
        y += front_throat_trim * 0.065
        # Sweeping muscular traps sloping up along the sides/back of the neck
        trap_wing = gauss(z, 2.02, 0.16) * gauss(abs_sin, 0.65, 0.32) * (0.45 + 0.55 * back)
        x += math.copysign(trap_wing * 0.095, sin_t)
        z_lift = trap_wing * 0.065
    else:
        z_lift = 0.0

    # 2. Chiseled Broad Pectoralis Major Plates (wide, bold, unified with chest!)
    if 1.24 < z < 1.90 and front > 0.05:
        f_w = smoothstep(0.05, 0.52, front)
        pec_l = gauss(ang_diff(theta, -0.44), 0.0, 0.42)
        pec_r = gauss(ang_diff(theta, +0.44), 0.0, 0.42)
        pec_h = smoothstep(1.28, 1.44, z) * (1.0 - smoothstep(1.68, 1.88, z))
        # Flat-beveled heroic pec plate puffing boldly forward (-Y_b)
        pec_bulk = (pec_l + pec_r) * pec_h * f_w
        y -= pec_bulk * 0.135
        x += math.copysign(pec_bulk * 0.045, sin_t)

    # 3. Broad Sweeping Latissimus Dorsi Wings (smooth V-taper sides/back!)
    if 0.65 < z < 1.85:
        lat_w = gauss(abs_sin, 0.88, 0.24) * gauss(z, 1.44, 0.34) * (0.40 + 0.60 * back)
        x += math.copysign(lat_w * 0.095, sin_t)
        y += lat_w * 0.045 * back

    # 4. Smooth Integrated External Obliques (sleek athletic taper — ZERO balloon love-handles!)
    if 0.42 < z < 1.15:
        ob_w = gauss(abs_sin, 0.78, 0.22) * gauss(z, 0.74, 0.24) * (0.55 + 0.45 * front)
        x += math.copysign(ob_w * 0.038, sin_t)
        y -= ob_w * 0.022 * front

    # 5. Clean Sculpted Head & Jawline Silhouette (z > 2.24)
    if z > 2.22:
        # Taper lower chin smoothly to a strong angular heroic V-chin
        chin_band = gauss(z, 2.34, 0.10) * smoothstep(0.35, 0.95, front)
        jaw_taper = smoothstep(2.24, 2.34, z) * (1.0 - smoothstep(2.44, 2.58, z))
        x *= 1.0 - jaw_taper * 0.085 * smoothstep(0.45, 0.95, abs_sin)
        y -= chin_band * gauss(abs_sin, 0.0, 0.44) * 0.052
        # Sleek overhanging supraorbital brow ridge (keeps glowing eyes crisp even in hunched slam!)
        brow = gauss(z, 2.668, 0.042) * smoothstep(0.45, 0.95, front) * (1.0 - smoothstep(0.65, 0.92, abs_sin))
        y -= brow * 0.032
        # Subtle temple contour (keep upper skull broad & smoothly rounded!)
        temple = gauss(abs_sin, 0.90, 0.18) * gauss(z, 2.62, 0.085)
        x *= 1.0 - temple * 0.035

    return Vector((x, y, z + z_lift))


def build_torso_head_object():
    bm = bmesh.new()

    # High-density continuous loft from sand-funnel tip (-1.05) all the way to crown (+2.94)!
    # Extra ring density on abs, pecs, clavicles, traps, jaw & eye sockets!
    z_rings = []
    segs_def = [
        (-1.05,  0.32, 22),  # tapered helical sand-funnel tail
        ( 0.32,  1.26, 26),  # 6-pack abs, serratus, obliques
        ( 1.26,  1.92, 24),  # massive pecs, under-pec arch, clavicles, lats
        ( 1.92,  2.26, 14),  # sweeping traps & muscular neck/SCM
        ( 2.26,  2.93, 28),  # bold featureless skull, jaw, brow ridge, deep eye sockets!
    ]
    z_rings.append(-1.05)
    for a, b, n in segs_def:
        for k in range(1, n + 1):
            z_rings.append(lerp(a, b, k / n))

    add_closed_loft(
        bm,
        z_rings,
        segs=72,
        point_fn=torso_base_surface_point,
        pole_bottom=(0.0, 0.03, -1.07),
        pole_top=(0.0, -0.03, 2.95),
    )

    obj = make_object_from_bmesh("DjinnTorsoHead", bm)

    # Catmull-Clark Subsurf Level 1 -> ~32k silky smooth all-quad vertices ready for ZBrush-grade sculpting!
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    sub = obj.modifiers.new(name="Subsurf", type="SUBSURF")
    sub.levels = 1
    sub.render_levels = 1
    sub.subdivision_type = "CATMULL_CLARK"
    bpy.ops.object.modifier_apply(modifier=sub.name)

    # High-Resolution Anatomical Sculpting Pass (pecs, 6-pack abs, serratus, clavicles, SCM, brow, deep sockets!)
    sculpt_torso_head_highres(obj)

    # Symmetric Collapse Decimate to ~8,800 triangles + validate!
    decimate_and_validate(obj, TARGET_TRIS_TORSO, symmetry_x=True)

    # Clean UVs + BodyMeta (partId, real 3D concavity + anatomical AO, glowing under-pec cracks, hNorm)
    set_body_attributes(obj, eval_torso_head_attrs)

    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)
    return obj


def sculpt_torso_head_highres(obj):
    """
    ZBrush-grade analytical anatomical sculpting on ~32k smooth quads:
    zero lumpiness, razor-clean heroic comic-book planes & muscle separation matching f13 & f16!
    """
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bm.normal_update()

    for v in bm.verts:
        x, y, z = v.co.x, v.co.y, v.co.z
        ax = abs(x)
        n = v.normal
        r_xy = max(math.hypot(x, y), 1e-4)
        front = clamp(-y / r_xy, 0.0, 1.0)
        back = clamp(y / r_xy, 0.0, 1.0)
        side = clamp(ax / r_xy, 0.0, 1.0)
        theta = math.atan2(x, -y)

        disp = 0.0

        # 1. Dynamic Helical Sand-Vortex Flutes on Lower Tapered Tail (z < 0.44)
        funnel_w = 1.0 - smoothstep(0.06, 0.48, z)
        if funnel_w > 0.002:
            h1 = math.sin(theta * 3.0 + z * 5.8)
            h2 = math.cos(theta * 5.0 + z * 9.5)
            disp += (h1 * 0.040 + h2 * 0.016) * funnel_w

        # 2. Chiseled Pectoralis Major Shelf, Sternal Cleft & Clavicular Ridges (z = 1.20..2.02)
        if 1.18 < z < 2.04 and front > 0.15:
            f_w = smoothstep(0.20, 0.78, front)

            # Deep crisp sternal cleft between left & right pecs
            sternum = gauss(ax, 0.0, 0.052) * smoothstep(1.32, 1.46, z) * (1.0 - smoothstep(1.74, 1.88, z)) * f_w
            disp -= sternum * 0.056

            # Sharp sculpted under-pec inverted-V arch groove (where the iconic gold crack glows!)
            az = under_pec_arch_z(ax)
            under_pec = gauss(z, az, 0.028) * (1.0 - smoothstep(0.56, 0.80, ax)) * f_w
            disp -= under_pec * 0.044

            # Bold beveled pec lower-edge lip right above the under-pec groove
            pec_lip = gauss(z, az + 0.085, 0.068) * smoothstep(0.06, 0.22, ax) * (1.0 - smoothstep(0.58, 0.82, ax)) * f_w
            disp += pec_lip * 0.032

            # Subtle horizontal muscular fiber striations across pecs (visible in f13 & f16!)
            pec_body = smoothstep(0.10, 0.28, ax) * (1.0 - smoothstep(0.55, 0.76, ax)) * smoothstep(1.38, 1.50, z) * (1.0 - smoothstep(1.72, 1.84, z)) * f_w
            disp += math.sin((z - 1.45) * 44.0 - ax * 6.0) * 0.007 * pec_body

            # Defined Collarbones (Clavicles) sweeping from sternal notch out to shoulders!
            clav_z = 1.87 + 0.05 * smoothstep(0.08, 0.65, ax)
            clav = gauss(z, clav_z, 0.026) * smoothstep(0.05, 0.14, ax) * (1.0 - smoothstep(0.62, 0.82, ax)) * f_w
            disp += clav * 0.024
            # Subtle suprasternal hollow right at throat base
            notch = gauss2(ax, 0.0, 0.075, z, 1.92, 0.045) * smoothstep(0.55, 0.95, front)
            disp -= notch * 0.028

            # Deltopectoral diagonal groove separating pecs from shoulder
            dg_x = lerp(0.76, 0.60, clamp((z - 1.48) / 0.40, 0.0, 1.0))
            deltopec = gauss(ax, dg_x, 0.042) * smoothstep(1.46, 1.58, z) * (1.0 - smoothstep(1.80, 1.92, z)) * f_w
            disp -= deltopec * 0.024

        # 3. Defined Sternocleidomastoid (SCM) Neck Cords V-ing up from sternal notch!
        if 1.88 < z < 2.38 and front > 0.15:
            scm_x = lerp(0.05, 0.165, clamp((z - 1.90) / 0.44, 0.0, 1.0))
            scm = gauss(ax, scm_x, 0.032) * smoothstep(1.90, 2.00, z) * (1.0 - smoothstep(2.26, 2.38, z)) * smoothstep(0.15, 0.70, front)
            disp += scm * 0.020
            # Center trachea hollow between SCM cords
            trach = gauss(ax, 0.0, 0.042) * smoothstep(1.94, 2.05, z) * (1.0 - smoothstep(2.20, 2.30, z)) * smoothstep(0.50, 0.95, front)
            disp -= trach * 0.018

        # 4. Sleek Integrated 6-Pack Rectus Abdominis (matches dramatic underlit abs in f16-f20!)
        if 0.36 < z < 1.38 and front > 0.25:
            ab_f = smoothstep(0.30, 0.82, front)
            # Subtle organic upward arch of each ab pair toward the outer ribs (natural anatomy, NOT flat grid!)
            arch_lift = 0.028 * smoothstep(0.04, 0.26, ax)
            ab_rows = [
                (1.19 + arch_lift, 0.168, 0.118, 0.084, 0.052),  # upper pair (widest, right below ribs)
                (0.96 + arch_lift, 0.156, 0.110, 0.082, 0.054),  # middle pair
                (0.73 + arch_lift, 0.140, 0.098, 0.084, 0.048),  # lower pair
                (0.50 + arch_lift * 0.5, 0.112, 0.082, 0.090, 0.028),  # tapering lower rectus fading cleanly into funnel!
            ]
            for (az_r, ax_r, wx_r, wz_r, amp_r) in ab_rows:
                block = gauss2(ax, ax_r, wx_r, z, az_r, wz_r) * ab_f
                disp += block * amp_r

            # Deep sculpted Linea Alba + curved Tendinous Intersections + Linea Semilunaris
            linea = gauss(ax, 0.0, 0.032) * smoothstep(0.42, 0.58, z) * (1.0 - smoothstep(1.25, 1.36, z)) * ab_f
            t1 = gauss(z, 1.075 + arch_lift, 0.022) * (1.0 - smoothstep(0.26, 0.38, ax)) * ab_f
            t2 = gauss(z, 0.845 + arch_lift, 0.022) * (1.0 - smoothstep(0.24, 0.36, ax)) * ab_f
            t3 = gauss(z, 0.615 + arch_lift, 0.022) * (1.0 - smoothstep(0.20, 0.30, ax)) * ab_f
            semi_x = lerp(0.23, 0.34, clamp((z - 0.45) / 0.80, 0.0, 1.0))
            semilun = gauss(ax, semi_x, 0.034) * smoothstep(0.46, 0.64, z) * (1.0 - smoothstep(1.22, 1.34, z)) * ab_f
            disp -= (linea * 0.036 + (t1 + t2 + t3) * 0.030 + semilun * 0.026)

        # 5. Diagonal Serratus Anterior Ribs & Sleek External Oblique Ridges (flanks z = 0.56..1.42)
        if 0.54 < z < 1.44 and side > 0.38:
            # Serratus anterior: 4 sleek diagonal rib fingers fanning down-forward beneath pecs/lats
            flank_mask = gauss(side, 0.78, 0.26) * smoothstep(0.78, 0.94, z) * (1.0 - smoothstep(1.28, 1.44, z)) * smoothstep(0.05, 0.55, front + 0.35)
            serr_phase = (z - ax * 0.32) * 48.0
            serr_rib = (0.5 + 0.5 * math.sin(serr_phase))
            disp += (serr_rib * 0.028 - (1.0 - serr_rib) * 0.012) * flank_mask

            # Sleek athletic oblique diagonal ridge sweeping down toward waist
            ob_mask = gauss(side, 0.72, 0.26) * gauss(z, 0.68, 0.18) * smoothstep(0.10, 0.65, front + 0.25)
            disp += ob_mask * 0.022

        # 6. Back Anatomy: Deep Spine Furrow, Scapulae & Trapezius Diamond (back > 0.35)
        if 0.48 < z < 2.22 and back > 0.30:
            b_w = smoothstep(0.32, 0.85, back)
            spine = gauss(ax, 0.0, 0.055) * smoothstep(0.48, 0.72, z) * (1.0 - smoothstep(2.00, 2.20, z)) * b_w
            disp -= spine * 0.038
            # Erector spinae muscular back columns
            erector = gauss(ax, 0.16, 0.085) * smoothstep(0.55, 0.85, z) * (1.0 - smoothstep(1.45, 1.75, z)) * b_w
            disp += erector * 0.026
            # Scapula / infraspinatus back pads
            scap = gauss2(ax, 0.34, 0.16, z, 1.66, 0.20) * b_w
            disp += scap * 0.032

        # 7. Sculpted Featureless Head: Sharp Overhanging Brow Ridge, Deep Orbital Eye Sockets & Cheek Planes!
        if z > 2.24 and y < -0.02:
            hf = smoothstep(0.32, 0.88, front)

            # Deeply recessed tilted almond orbital eye sockets at x = ±0.092, z = 2.585!
            for s in (-1.0, 1.0):
                dx = x - s * 0.092
                dz = z - 2.585
                tilt = s * 0.21
                ct, st = math.cos(tilt), math.sin(tilt)
                rx_e = dx * ct + dz * st
                rz_e = -dx * st + dz * ct
                sock = math.exp(-((rx_e / 0.066) ** 2 + (rz_e / 0.036) ** 2)) * hf
                disp -= sock * 0.056

            # Prominent sculpted overhanging brow ridge (supraorbital arch) + fierce glabella scowl!
            brow_arch_z = 2.668 + 0.016 * smoothstep(0.03, 0.14, ax)
            brow = gauss(z, brow_arch_z, 0.028) * (1.0 - smoothstep(0.14, 0.22, ax)) * smoothstep(0.50, 0.94, front)
            disp += brow * 0.018
            glabella = gauss2(ax, 0.0, 0.022, z, 2.635, 0.030) * smoothstep(0.75, 0.98, front)
            disp -= glabella * 0.016

            # Subtle sleek cheekbone planar ridge right beneath orbital socket (smooth, NO lumps!)
            cheek = gauss2(ax, 0.132, 0.048, z, 2.515, 0.034) * smoothstep(0.35, 0.82, front)
            disp += cheek * 0.014

            # Crisp jawline edge separating chin/mandible from neck underneath!
            jaw_edge_z = 2.275 + 0.11 * smoothstep(0.04, 0.18, ax)
            under_jaw = gauss(z, jaw_edge_z - 0.038, 0.028) * (1.0 - smoothstep(0.16, 0.23, ax)) * smoothstep(0.25, 0.80, front)
            disp -= under_jaw * 0.028

        if abs(disp) > 1e-6:
            v.co += n * disp

    # Gentle polish pass for silky sculpted sand-clay transitions
    bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=0.18, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.normal_update()
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


def eval_torso_head_attrs(co, normal, concavity):
    x, y, z = co.x, co.y, co.z
    ax = abs(x)
    r_xy = max(math.hypot(x, y), 1e-4)
    front = clamp(-y / r_xy, 0.0, 1.0)
    side = clamp(ax / r_xy, 0.0, 1.0)
    theta = math.atan2(x, -y)

    # Part IDs: 0=funnel, 1=torso, 2=head (smoothly blended across neck for seamless crumble!)
    if z < 0.36:
        part_id = 0.0
    elif ax < 0.32:
        part_id = 1.0 + smoothstep(2.08, 2.26, z)
    else:
        part_id = 1.0

    crevice = 0.0
    crack = 0.0

    # Funnel flutes AO
    funnel_w = 1.0 - smoothstep(0.06, 0.48, z)
    if funnel_w > 0.002:
        crevice = max(crevice, (0.5 - 0.5 * math.sin(theta * 3.0 + z * 5.8)) * 0.42 * funnel_w)

    # Sternal cleft + razor-crisp glowing gold under-pec arch crack (matches f10-f14!)
    if 1.05 < z < 1.92 and front > 0.20:
        f_w = smoothstep(0.25, 0.82, front)
        sternum = gauss(ax, 0.0, 0.056) * smoothstep(1.32, 1.46, z) * (1.0 - smoothstep(1.74, 1.88, z)) * f_w
        crevice = max(crevice, sternum * 0.78)

        az = under_pec_arch_z(ax)
        under_pec = gauss(z, az, 0.022) * (1.0 - smoothstep(0.54, 0.76, ax)) * f_w
        crevice = max(crevice, under_pec * 0.88)
        crack = max(crack, under_pec * 1.12)

        # Crisp solar-plexus / upper-abs golden branching cracks (matches f12-f14!)
        solar = gauss(ax, 0.0, 0.034) * gauss(z, 1.32, 0.10) * f_w
        rib_crack = gauss(ax, 0.35, 0.088) * gauss(z, 1.18, 0.022) * f_w
        crack = max(crack, solar * 0.92, rib_crack * 0.78)

    # Subtle anatomical AO for 6-pack abs (lets real 3D geometry & concavity sculpt naturally!)
    if 0.38 < z < 1.38 and front > 0.28:
        f_w = smoothstep(0.32, 0.82, front)
        arch_lift = 0.028 * smoothstep(0.04, 0.26, ax)
        linea = gauss(ax, 0.0, 0.036) * smoothstep(0.42, 0.58, z) * (1.0 - smoothstep(1.25, 1.36, z)) * f_w
        h_abs = (
            gauss(z, 1.075 + arch_lift, 0.022) + gauss(z, 0.845 + arch_lift, 0.022) + gauss(z, 0.615 + arch_lift, 0.022)
        ) * (1.0 - smoothstep(0.25, 0.38, ax)) * f_w
        semi_x = lerp(0.23, 0.34, clamp((z - 0.45) / 0.80, 0.0, 1.0))
        semilun = gauss(ax, semi_x, 0.034) * smoothstep(0.46, 0.64, z) * (1.0 - smoothstep(1.22, 1.34, z)) * f_w
        crevice = max(crevice, clamp(linea * 0.56 + h_abs * 0.50 + semilun * 0.42, 0.0, 0.76))

    if 0.76 < z < 1.44 and side > 0.38:
        flank_mask = gauss(side, 0.78, 0.26) * smoothstep(0.78, 0.94, z) * (1.0 - smoothstep(1.28, 1.44, z))
        serr_v = 0.5 - 0.5 * math.sin((z - ax * 0.32) * 48.0)
        crevice = max(crevice, serr_v * flank_mask * 0.55)

    # Deep dark recessed orbital eye sockets + subtle under-jaw shadow
    if z > 2.22 and y < -0.05:
        hf = smoothstep(0.32, 0.88, front)
        for s in (-1.0, 1.0):
            dx = x - s * 0.092
            dz = z - 2.585
            tilt = s * 0.21
            ct, st = math.cos(tilt), math.sin(tilt)
            rx_e = dx * ct + dz * st
            rz_e = -dx * st + dz * ct
            sock = math.exp(-((rx_e / 0.072) ** 2 + (rz_e / 0.044) ** 2)) * hf
            crevice = max(crevice, sock * 1.0)
        jaw_edge_z = 2.275 + 0.11 * smoothstep(0.04, 0.18, ax)
        under_jaw = gauss(z, jaw_edge_z - 0.04, 0.035) * (1.0 - smoothstep(0.16, 0.24, ax)) * hf
        crevice = max(crevice, under_jaw * 0.68)

    h_norm = clamp((z - (-1.05)) / (2.94 - (-1.05)), 0.0, 1.0)
    uv_u = (theta / (2.0 * math.pi)) % 1.0
    if part_id > 1.5:
        uv_v = clamp(0.34 + 0.66 * ((z - 2.24) / 0.70), 0.32, 1.0)
    else:
        uv_v = h_norm

    return part_id, crevice, crack, h_norm, uv_u, uv_v


# ---------------------------------------------------------------------------
# 2. Glowing Gold Eye Slits Mesh (nested cleanly in orbital sockets of DjinnTorsoHead)
# ---------------------------------------------------------------------------
def build_eyes_object():
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    seg_u = 14
    seg_v = 8

    for side in (-1.0, 1.0):
        # Match exact orbital sockets carved at x = ±0.092, z = 2.585 — seated clearly forward of socket base so eyes glare cleanly even in hunched slam!
        cx = side * 0.094
        cy = -0.344
        cz = 2.582
        half_w = 0.068
        half_h = 0.032
        tilt = side * 0.20

        cos_r = math.cos(tilt)
        sin_r = math.sin(tilt)

        grid = []
        for iv in range(seg_v + 1):
            tv = (iv / seg_v) * 2.0 - 1.0
            row = []
            for iu in range(seg_u + 1):
                tu = (iu / seg_u) * 2.0 - 1.0
                env = max(0.06, 1.0 - tu * tu)
                lx = tu * half_w
                lz = tv * half_h * env
                ly_bulge = -(1.0 - 0.55 * (tu * tu + tv * tv)) * 0.025

                rx = lx * cos_r - lz * sin_r
                rz = lx * sin_r + lz * cos_r
                curve_y = abs(tu) * 0.022 + (0.020 * abs(tu) if side * tu > 0 else 0.0)

                v = bm.verts.new(Vector((cx + rx, cy + ly_bulge + curve_y, cz + rz)))
                row.append((v, iu / seg_u, iv / seg_v))
            grid.append(row)

        for iv in range(seg_v):
            for iu in range(seg_u):
                v0, u0, w0 = grid[iv][iu]
                v1, u1, w1 = grid[iv][iu + 1]
                v2, u2, w2 = grid[iv + 1][iu + 1]
                v3, u3, w3 = grid[iv + 1][iu]
                f = bm.faces.new((v0, v1, v2, v3))
                for loop, (uu, vv) in zip(f.loops, ((u0, w0), (u1, w1), (u2, w2), (u3, w3))):
                    loop[uv_layer].uv = (uu, vv)

    bmesh.ops.triangulate(bm, faces=bm.faces, quad_method="BEAUTY", ngon_method="BEAUTY")
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("DjinnEyesMesh")
    bm.to_mesh(mesh)
    bm.free()
    mesh.validate(verbose=False, clean_customdata=False)
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new("DjinnEyes", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)
    return obj


# ---------------------------------------------------------------------------
# 3. Sleek Sculpted Upper Arm (Continuous Superhero Deltoid -> Biceps/Triceps -> Elbow)
#    Origin at shoulder pivot (0,0,0), bone extends along -Z_b to -ARM_L1
# ---------------------------------------------------------------------------
def build_upper_arm_object(side):
    """side = -1 for Left (-X), +1 for Right (+X). Pure sculpted continuous loft + Subsurf!"""
    suffix = "L" if side < 0 else "R"
    name = f"DjinnUpperArm_{suffix}"
    bm = bmesh.new()

    z_top = 0.34
    z_bot = -(ARM_L1 + 0.16)  # -1.22
    n_rings = 48
    u_vals = [i / n_rings for i in range(1, n_rings)]

    def upper_arm_pt(u, theta):
        z = lerp(z_bot, z_top, u)
        t_bone = clamp(-z / ARM_L1, 0.0, 1.0)
        sin_t = math.sin(theta)
        cos_t = math.cos(theta)  # +1 = front (-Y_b), -1 = back (+Y_b)
        front = max(0.0, cos_t)
        back = max(0.0, -cos_t)
        outer = max(0.0, sin_t * side)
        inner = max(0.0, -sin_t * side)

        cap = 1.0
        if z > 0.0:
            cu = clamp(z / z_top, 0.0, 1.0)
            cap = math.sqrt(max(0.001, 1.0 - cu * cu))
        elif z < -ARM_L1:
            cu = clamp((-z - ARM_L1) / 0.16, 0.0, 1.0)
            cap = math.sqrt(max(0.001, 1.0 - cu * cu))

        # Core muscular arm taper from broad shoulder to strong elbow
        rx = lerp(0.325, 0.215, smoothstep(0.0, 1.0, t_bone)) * cap
        ry = lerp(0.315, 0.215, smoothstep(0.0, 1.0, t_bone)) * cap

        # 1. Massive 3-Headed Deltoid sweeping smoothly over shoulder cap (t_bone = 0.0..0.44)
        delt_lat = gauss(t_bone, 0.12, 0.23) * (0.45 + 0.55 * outer) * cap
        delt_ant = gauss(t_bone, 0.10, 0.20) * front * (0.55 + 0.45 * outer) * cap
        delt_pos = gauss(t_bone, 0.10, 0.21) * back * (0.55 + 0.45 * outer) * cap
        rx += delt_lat * 0.135
        ry += delt_lat * 0.060 + delt_ant * 0.075 + delt_pos * 0.085

        # 2. Bulging Heroic Biceps peak (anterior -Y_b, t_bone ~ 0.56)
        biceps = gauss(t_bone, 0.56, 0.23) * math.pow(front, 1.15) * cap
        ry += biceps * 0.125
        rx += biceps * 0.028

        # 3. Brachialis lateral muscular wedge between biceps & triceps (outer side)
        brach = gauss(t_bone, 0.62, 0.22) * outer * (0.6 + 0.4 * front) * cap
        rx += brach * 0.048

        # 4. Horseshoe Triceps (massive outer-back lateral head + inner-back long head!)
        tri_lat = gauss(t_bone, 0.48, 0.22) * back * outer * cap
        tri_long = gauss(t_bone, 0.54, 0.24) * back * (0.45 + 0.55 * inner) * cap
        ry += tri_lat * 0.115 + tri_long * 0.105
        rx += tri_lat * 0.055 + tri_long * 0.025

        # 5. Crisp Anatomical Deltoid V-Insertion & Bicipital Separation Grooves!
        delt_ins_z = -0.34 - 0.08 * outer
        delt_groove = gauss(z, delt_ins_z, 0.042) * (0.35 + 0.65 * outer) * cap
        bicip_groove = gauss(cos_t, -0.05, 0.22) * gauss(t_bone, 0.56, 0.22) * cap
        # Subtle triceps horseshoe flat tendon above elbow back
        tri_flat = gauss(t_bone, 0.80, 0.12) * math.pow(back, 1.6) * cap

        rx -= (delt_groove * 0.024 + bicip_groove * 0.026)
        ry -= (delt_groove * 0.018 + tri_flat * 0.022)

        # Slight medial shoulder overlap offset at top so deltoid seats seamlessly into torso!
        x_off = -side * 0.055 * (1.0 - smoothstep(0.0, 0.28, t_bone)) * cap

        return Vector((x_off + sin_t * max(0.01, rx), -cos_t * max(0.01, ry), z))

    add_closed_loft(
        bm,
        u_vals,
        segs=48,
        point_fn=upper_arm_pt,
        pole_bottom=(0.0, 0.0, z_bot),
        pole_top=(-side * 0.04, 0.0, z_top),
    )

    obj = make_object_from_bmesh(name, bm)

    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    sub = obj.modifiers.new(name="Subsurf", type="SUBSURF")
    sub.levels = 1
    sub.render_levels = 1
    sub.subdivision_type = "CATMULL_CLARK"
    bpy.ops.object.modifier_apply(modifier=sub.name)

    decimate_and_validate(obj, TARGET_TRIS_UPPER, symmetry_x=False)
    set_body_attributes(obj, lambda co, n, c: eval_upper_arm_attrs(co, n, c, side))

    obj.location = (side * SHOULDER_X, -SHOULDER_Z_THREE, SHOULDER_Y_THREE)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)
    return obj


def eval_upper_arm_attrs(co, normal, concavity, side):
    x, y, z = co.x, co.y, co.z
    t_bone = clamp(-z / ARM_L1, 0.0, 1.0)
    r_xy = max(math.hypot(x, y), 1e-4)
    outer = clamp((x * side) / r_xy, 0.0, 1.0)
    cos_t = clamp(-y / r_xy, -1.0, 1.0)
    theta = math.atan2(x, -y)

    delt_ins_z = -0.34 - 0.08 * outer
    delt_groove = gauss(z, delt_ins_z, 0.052) * (0.35 + 0.65 * outer)
    side_groove = gauss(cos_t, -0.05, 0.25) * gauss(t_bone, 0.56, 0.24)
    crevice = clamp(delt_groove * 0.68 + side_groove * 0.80, 0.0, 0.90)
    crack = clamp(side_groove * 0.14, 0.0, 0.20)
    h_norm = clamp(0.78 - t_bone * 0.18, 0.55, 0.85)

    uv_u = (theta / (2.0 * math.pi)) % 1.0
    uv_v = clamp(0.36 + 0.62 * (1.0 - t_bone), 0.34, 1.0)
    return 3.0, crevice, crack, h_norm, uv_u, uv_v


# ---------------------------------------------------------------------------
# 4. Sleek Heroic Forearm + Real 3D Sculpted Clenched Fist (4 Fingers + Thumb!)
#    Origin at elbow pivot (0,0,0), bone extends along -Z_b to fist center -ARM_L2
# ---------------------------------------------------------------------------
def build_forearm_fist_object(side):
    """side = -1 for Left (-X), +1 for Right (+X)."""
    suffix = "L" if side < 0 else "R"
    name = f"DjinnForearmFist_{suffix}"
    bm = bmesh.new()

    wrist_z = -0.82

    # ---- A. Sleek Heroic Tapered Forearm Loft (ZERO peanut lumps!) ----
    # Thick sweeping brachioradialis/extensor belly just below elbow, tapering cleanly to angular wrist!
    z_top = 0.19
    n_f = 28
    u_fore = [i / n_f for i in range(1, n_f)]

    def forearm_pt(u, theta):
        z = lerp(wrist_z - 0.08, z_top, u)
        tf = clamp(-z / abs(wrist_z), 0.0, 1.0)
        sin_t = math.sin(theta)
        cos_t = math.cos(theta)  # +1 = front (-Y_b)
        outer = max(0.0, sin_t * side)
        inner = max(0.0, -sin_t * side)
        front = max(0.0, cos_t)
        back = max(0.0, -cos_t)

        cap = 1.0
        if z > 0.0:
            cu = clamp(z / z_top, 0.0, 1.0)
            cap = math.sqrt(max(0.001, 1.0 - cu * cu))

        # Smooth athletic forearm taper (thick muscular upper forearm -> strong sleek wrist!)
        belly = math.sin(clamp(tf * 1.15, 0.0, 1.0) * math.pi)
        rx = (lerp(0.225, 0.175, tf) + belly * 0.082) * cap
        ry = (lerp(0.220, 0.158, tf) + belly * 0.072) * cap

        # Sweeping brachioradialis ridge (outer-front, peaks around tf = 0.28)
        brach = gauss(tf, 0.28, 0.24) * outer * (0.45 + 0.55 * front) * cap
        # Flexor bulk (inner-front, peaks around tf = 0.34)
        flex = gauss(tf, 0.34, 0.24) * inner * (0.45 + 0.55 * front) * cap
        # Extensor crest (outer-back, peaks around tf = 0.32)
        ext = gauss(tf, 0.32, 0.25) * back * (0.50 + 0.50 * outer) * cap

        rx += brach * 0.048 + flex * 0.036 + ext * 0.024
        ry += brach * 0.034 + flex * 0.032 + ext * 0.040

        # Subtle muscular spiral tendon flutes along lower forearm
        flute = math.sin(theta * 4.0 + tf * 1.6 * side) * 0.011 * math.sin(tf * math.pi) * cap
        rx += flute
        ry += flute

        return Vector((sin_t * max(0.01, rx), -cos_t * max(0.01, ry), z))

    add_closed_loft(
        bm,
        u_fore,
        segs=36,
        point_fn=forearm_pt,
        pole_bottom=(0.0, 0.0, wrist_z - 0.10),
        pole_top=(0.0, 0.0, z_top),
    )

    # ---- B. Giant Heroic Clenched Fist (Broad Palm + 4 Articulated Curled Fingers + Wrapped Thumb!) ----
    # 1. Solid Metacarpal Palm / Back-of-Hand Block (seamless transition from wrist at -0.82!)
    add_superellipsoid(
        bm,
        center=(side * 0.012, 0.025, -1.01),
        radii=(0.232, 0.172, 0.215),
        rot_deg=(-4.0, side * 5.0, 0.0),
        power=0.62,
        u_segs=20,
        v_segs=14,
    )
    # Bulging Thenar Eminence (thumb palm pad on inner-front)
    add_ellipsoid(
        bm,
        center=(-side * 0.145, -0.095, -0.965),
        radii=(0.125, 0.118, 0.145),
        rot_deg=(12.0, side * 14.0, side * 16.0),
    )

    # 2. Four Individual Sculpted Curled Fingers (Index, Middle, Ring, Pinky)
    finger_specs = [
        # (x_rel_inner_to_outer, mcp_z, len1, rad)
        (-0.142, -1.168, 0.150, 0.066),  # Index finger
        (-0.044, -1.190, 0.160, 0.069),  # Middle finger (largest hero knuckle)
        (+0.056, -1.174, 0.150, 0.065),  # Ring finger
        (+0.148, -1.142, 0.132, 0.058),  # Pinky finger
    ]
    for (fx_raw, mcp_z, l1, frad) in finger_specs:
        fx = side * fx_raw
        p_mcp = Vector((fx, 0.062, mcp_z))
        p_pip = Vector((fx, -0.118, mcp_z - l1 * 0.72))
        p_dip = Vector((fx, -0.184, mcp_z - l1 * 0.16))
        p_tip = Vector((fx, -0.080, mcp_z + 0.058))

        add_ellipsoid(bm, p_mcp, (frad * 1.10, frad * 1.12, frad * 1.06))
        add_capsule(bm, p_mcp, p_pip, frad * 1.04, frad * 0.98, segs=12, rings=4)
        add_capsule(bm, p_pip, p_dip, frad * 0.98, frad * 0.90, segs=12, rings=4)
        add_capsule(bm, p_dip, p_tip, frad * 0.86, frad * 0.78, segs=10, rings=3)

    # 3. Massive Wrapped Thumb clenching firmly over index & middle fingers!
    t0 = Vector((-side * 0.195, -0.055, -0.980))
    t1 = Vector((-side * 0.218, -0.175, -1.105))
    t2 = Vector((-side * 0.068, -0.242, -1.158))
    t3 = Vector((+side * 0.042, -0.214, -1.125))
    add_capsule(bm, t0, t1, 0.082, 0.076, segs=12, rings=4)
    add_capsule(bm, t1, t2, 0.076, 0.070, segs=12, rings=4)
    add_capsule(bm, t2, t3, 0.068, 0.060, segs=12, rings=4)

    obj = make_object_from_bmesh(name, bm)
    voxel_remesh_and_smooth(obj, voxel_size=0.017, smooth_iters=7, smooth_factor=0.52)

    sculpt_forearm_fist_highres(obj, side)
    decimate_and_validate(obj, TARGET_TRIS_FOREARM, symmetry_x=False)
    set_body_attributes(obj, lambda co, n, c: eval_forearm_fist_attrs(co, n, c, side))

    obj.location = (side * SHOULDER_X, -SHOULDER_Z_THREE, SHOULDER_Y_THREE - ARM_L1)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)
    return obj


def sculpt_forearm_fist_highres(obj, side):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bm.normal_update()

    groove_xs = [side * gx for gx in (-0.094, +0.006, +0.102)]

    for v in bm.verts:
        x, y, z = v.co.x, v.co.y, v.co.z
        n = v.normal
        disp = 0.0

        # Subtle natural wrist taper crease (NO harsh cuff!)
        if -0.92 < z < -0.74:
            front = clamp(-y / max(math.hypot(x, y), 1e-4), 0.0, 1.0)
            wrist_g = gauss(z, -0.835, 0.026) * (0.25 + 0.75 * front)
            disp -= wrist_g * 0.009

        # Crisp inter-finger separation valleys on curled fist!
        if z < -0.98 and y < 0.14:
            fist_env = smoothstep(-0.98, -1.09, z)
            for gx in groove_xs:
                fg = gauss(x, gx, 0.016) * fist_env * smoothstep(0.14, -0.05, y)
                disp -= fg * 0.017

        if abs(disp) > 1e-6:
            v.co += n * disp

    bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=0.14, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.normal_update()
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


def eval_forearm_fist_attrs(co, normal, concavity, side):
    x, y, z = co.x, co.y, co.z
    theta = math.atan2(x, -y)
    t_all = clamp(-z / (ARM_L2 + 0.28), 0.0, 1.0)

    crevice = 0.0
    crack = 0.0
    if z >= -0.82:
        tf = clamp(-z / 0.82, 0.0, 1.0)
        crevice = clamp((0.5 - 0.5 * math.sin(theta * 4.0 + tf * 1.6 * side)) * 0.36 * math.sin(tf * math.pi), 0.0, 0.55)
        crack = crevice * 0.15 * smoothstep(0.35, 0.95, tf)
    else:
        groove_xs = [side * gx for gx in (-0.094, +0.006, +0.102)]
        fg_max = 0.0
        if z < -0.98 and y < 0.14:
            for gx in groove_xs:
                fg_max = max(fg_max, gauss(x, gx, 0.020) * smoothstep(-0.98, -1.09, z))
        crevice = max(crevice, fg_max * 0.85, gauss(z, -0.84, 0.032) * 0.35)

    h_norm = clamp(0.58 - t_all * 0.36, 0.22, 0.65)
    uv_u = (theta / (2.0 * math.pi)) % 1.0
    uv_v = clamp(0.36 + 0.62 * (1.0 - t_all), 0.34, 1.0)
    return 3.0, crevice, crack, h_norm, uv_u, uv_v


# ---------------------------------------------------------------------------
# Export GLB
# ---------------------------------------------------------------------------
def export_djinn_glb(objects):
    os.makedirs(os.path.dirname(GLB_OUT), exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]

    bpy.ops.export_scene.gltf(
        filepath=GLB_OUT,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_normals=True,
        export_materials="NONE",
        export_vertex_color="ACTIVE",
        export_active_vertex_color_when_no_material=True,
        export_animations=False,
    )
    size_kb = os.path.getsize(GLB_OUT) / 1024.0
    total_tris = sum(len(o.data.polygons) for o in objects)
    print(f"[djinn] exported GLB -> {GLB_OUT} ({size_kb:.1f} KB, {total_tris} total tris)")
    for o in objects:
        verts = o.data.vertices
        xs = [v.co.x for v in verts]
        ys = [v.co.y for v in verts]
        zs = [v.co.z for v in verts]
        print(
            f"  - {o.name:20s}: {len(verts):5d} verts, {len(o.data.polygons):5d} tris | "
            f"loc=({o.location.x:+.2f},{o.location.y:+.2f},{o.location.z:+.2f}) | "
            f"local X[{min(xs):+.2f},{max(xs):+.2f}] Y[{min(ys):+.2f},{max(ys):+.2f}] Z[{min(zs):+.2f},{max(zs):+.2f}]"
        )


# ---------------------------------------------------------------------------
# Exact 2-Bone IK Preview Poser (matches DjinnAbility.js _poseDjinn!)
# ---------------------------------------------------------------------------
def quat_from_unit_vectors(v_from, v_to):
    a = v_from.normalized()
    b = v_to.normalized()
    r = a.dot(b) + 1.0
    if r < 1e-6:
        axis = Vector((1.0, 0.0, 0.0)) if abs(a.x) < 0.9 else Vector((0.0, 1.0, 0.0))
        return Quaternion(axis, math.pi)
    c = a.cross(b)
    q = Quaternion((r, c.x, c.y, c.z))
    q.normalize()
    return q


def pose_djinn_in_blender(parts, mode="raised"):
    torso, eyes, ua_l, ua_r, fa_l, fa_r = parts

    if mode == "raised":
        waist_y_three = 1.04
        waist_z_three = 0.0
        hunch_pitch = -0.05
        targets_three = {
            -1: (Vector((-1.24, 4.35, 0.14)), Vector((-3.1, 3.15, 0.35))),
            +1: (Vector((+1.24, 4.35, 0.14)), Vector((+3.1, 3.15, 0.35))),
        }
    else:
        waist_y_three = 0.88
        waist_z_three = 0.16
        hunch_pitch = 0.56
        targets_three = {
            -1: (Vector((-1.44, 0.30, 1.32)), Vector((-3.2, 2.35, 0.95))),
            +1: (Vector((+1.44, 0.30, 1.32)), Vector((+3.2, 2.35, 0.95))),
        }

    waist_pos_b = three_to_blender(0.0, waist_y_three, waist_z_three)
    waist_quat_b = Quaternion((1.0, 0.0, 0.0), hunch_pitch)

    for o in (torso, eyes):
        o.rotation_mode = "QUATERNION"
        o.location = waist_pos_b
        o.rotation_quaternion = waist_quat_b

    neg_z_b = Vector((0.0, 0.0, -1.0))

    for side, ua, fa in ((-1, ua_l, fa_l), (+1, ua_r, fa_r)):
        sh_local_b = three_to_blender(side * SHOULDER_X, SHOULDER_Y_THREE, SHOULDER_Z_THREE)
        sh_world_b = waist_pos_b + (waist_quat_b @ sh_local_b)

        tgt_t, pole_t = targets_three[side]
        tgt_b = three_to_blender(tgt_t.x, tgt_t.y, tgt_t.z)
        pole_b = three_to_blender(pole_t.x, pole_t.y, pole_t.z)

        v_a = tgt_b - sh_world_b
        dist = v_a.length
        min_d = abs(ARM_L1 - ARM_L2) + 0.08
        max_d = ARM_L1 + ARM_L2 - 0.02
        v_a = v_a / max(dist, 1e-5)
        clamped_d = clamp(dist, min_d, max_d)

        along = (ARM_L1 * ARM_L1 + clamped_d * clamped_d - ARM_L2 * ARM_L2) / (2.0 * clamped_d)
        perp = math.sqrt(max(0.0, ARM_L1 * ARM_L1 - along * along))

        v_b = pole_b - sh_world_b
        v_b = v_b - v_a * v_b.dot(v_a)
        v_b = v_b.normalized() if v_b.length_squared > 1e-6 else Vector((0.0, 1.0, 0.0))

        elbow_b = sh_world_b + v_a * along + v_b * perp
        dir1 = (elbow_b - sh_world_b).normalized()
        q1 = quat_from_unit_vectors(neg_z_b, dir1)

        hand_b = sh_world_b + v_a * clamped_d
        dir2 = (hand_b - elbow_b).normalized()
        q2 = quat_from_unit_vectors(neg_z_b, dir2)

        ua.rotation_mode = "QUATERNION"
        ua.location = sh_world_b
        ua.rotation_quaternion = q1

        fa.rotation_mode = "QUATERNION"
        fa.location = elbow_b
        fa.rotation_quaternion = q2


# ---------------------------------------------------------------------------
# EEVEE Preview Materials & Lighting (Rich Dark Charcoal-Brown Sand + Gold Cracks + Rim!)
# ---------------------------------------------------------------------------
def setup_preview_materials(parts):
    torso, eyes, ua_l, ua_r, fa_l, fa_r = parts

    mat = bpy.data.materials.new(name="DjinnSandPreviewMat")
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.78
    bsdf.inputs["Specular IOR Level"].default_value = 0.24

    vcol = nt.nodes.new("ShaderNodeVertexColor")
    vcol.layer_name = "BodyMeta"
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(vcol.outputs["Color"], sep.inputs["Color"])

    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 32.0
    noise.inputs["Detail"].default_value = 6.0
    nt.links.new(tex_coord.outputs["Object"], noise.inputs["Vector"])

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.14
    bump.inputs["Distance"].default_value = 0.015
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
    ao.samples = 16
    ao.inputs["Distance"].default_value = 0.32

    inv_crev = nt.nodes.new("ShaderNodeMath")
    inv_crev.operation = "SUBTRACT"
    inv_crev.inputs[0].default_value = 1.0
    nt.links.new(sep.outputs["Green"], inv_crev.inputs[1])

    ao_mul = nt.nodes.new("ShaderNodeMath")
    ao_mul.operation = "MULTIPLY"
    nt.links.new(ao.outputs["AO"], ao_mul.inputs[0])
    nt.links.new(inv_crev.outputs["Value"], ao_mul.inputs[1])

    mix_col = nt.nodes.new("ShaderNodeMix")
    mix_col.data_type = "RGBA"
    mix_col.inputs["A"].default_value = (0.008, 0.006, 0.005, 1.0)  # deep charcoal-brown sand crevices
    mix_col.inputs["B"].default_value = (0.095, 0.078, 0.064, 1.0)  # dark moody sand muscle tops (matches f13!)
    nt.links.new(ao_mul.outputs["Value"], mix_col.inputs["Factor"])
    nt.links.new(mix_col.outputs["Result"], bsdf.inputs["Base Color"])

    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.24
    rim_ramp = nt.nodes.new("ShaderNodeValToRGB")
    rim_ramp.color_ramp.elements[0].position = 0.64
    rim_ramp.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
    rim_ramp.color_ramp.elements[1].position = 0.96
    rim_ramp.color_ramp.elements[1].color = (0.88, 0.48, 0.10, 1.0)
    nt.links.new(lw.outputs["Facing"], rim_ramp.inputs["Fac"])

    crack_col = nt.nodes.new("ShaderNodeMix")
    crack_col.data_type = "RGBA"
    crack_col.inputs["A"].default_value = (0.0, 0.0, 0.0, 1.0)
    crack_col.inputs["B"].default_value = (1.8, 1.25, 0.26, 1.0)
    nt.links.new(sep.outputs["Blue"], crack_col.inputs["Factor"])

    add_em = nt.nodes.new("ShaderNodeMix")
    add_em.data_type = "RGBA"
    add_em.blend_type = "ADD"
    add_em.inputs["Factor"].default_value = 1.0
    nt.links.new(rim_ramp.outputs["Color"], add_em.inputs["A"])
    nt.links.new(crack_col.outputs["Result"], add_em.inputs["B"])

    nt.links.new(add_em.outputs["Result"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.25
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    for o in (torso, ua_l, ua_r, fa_l, fa_r):
        o.data.materials.clear()
        o.data.materials.append(mat)

    eye_mat = bpy.data.materials.new(name="DjinnEyePreviewMat")
    ent = eye_mat.node_tree
    ent.nodes.clear()
    e_out = ent.nodes.new("ShaderNodeOutputMaterial")
    e_em = ent.nodes.new("ShaderNodeEmission")
    e_em.inputs["Color"].default_value = (1.0, 0.80, 0.24, 1.0)
    e_em.inputs["Strength"].default_value = 16.0
    ent.links.new(e_em.outputs["Emission"], e_out.inputs["Surface"])

    eyes.data.materials.clear()
    eyes.data.materials.append(eye_mat)


def add_light(name, kind, loc, target, energy, color, size=2.5):
    ld = bpy.data.lights.new(name=name, type=kind)
    ld.energy = energy
    ld.color = color
    if kind == "AREA":
        ld.size = size
    lo = bpy.data.objects.new(name=name, object_data=ld)
    lo.location = loc
    direction = Vector(target) - Vector(loc)
    lo.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(lo)
    return lo


def look_at(cam_obj, target):
    direction = Vector(target) - cam_obj.location
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def render_previews(parts):
    os.makedirs(PREVIEW_DIR, exist_ok=True)
    setup_preview_materials(parts)

    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.image_settings.file_format = "PNG"
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = "AgX"

    world = bpy.data.worlds.new("DjinnPreviewWorld")
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.008, 0.011, 0.018, 1.0)
        bg.inputs["Strength"].default_value = 0.45
    scene.world = world

    # Dramatic moonlit key + golden under-bounce + crisp amber rim lights
    add_light("MoonKey", "AREA", (-1.8, -5.2, 6.4), (0.0, 0.0, 2.3), 820, (0.85, 0.90, 1.0), size=2.6)
    add_light("GoldUnder", "AREA", (0.2, -3.4, 0.20), (0.0, 0.0, 2.1), 540, (1.0, 0.62, 0.16), size=2.2)
    add_light("AmberRimL", "AREA", (-5.0, 1.8, 3.6), (0.0, 0.0, 2.4), 760, (1.0, 0.58, 0.14), size=2.8)
    add_light("AmberRimR", "AREA", (5.0, 1.8, 3.6), (0.0, 0.0, 2.4), 760, (1.0, 0.58, 0.14), size=2.8)

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 36.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    # 1. Hero Front 3/4 Raised Arms Preview (full figure framed: raised fists to funnel tail!)
    pose_djinn_in_blender(parts, mode="raised")
    cam_obj.location = (2.15, -8.50, 3.85)
    look_at(cam_obj, (0.0, 0.0, 2.35))
    scene.render.filepath = PREVIEW_RAISED
    bpy.ops.render.render(write_still=True)
    print(f"[djinn] rendered hero front 3/4 raised preview -> {PREVIEW_RAISED}")

    # 2. Diagnostic Slam Pose Preview (full hunched torso + both slammed clenched fists!)
    pose_djinn_in_blender(parts, mode="slam")
    scene.render.resolution_x = 960
    scene.render.resolution_y = 540
    cam_obj.location = (1.15, -7.40, 3.60)
    look_at(cam_obj, (0.0, -0.35, 1.40))
    scene.render.filepath = PREVIEW_SLAM
    bpy.ops.render.render(write_still=True)
    print(f"[djinn] rendered slam diagnostic preview -> {PREVIEW_SLAM}")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def main():
    args = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    skip_preview = "--no-preview" in args

    clear_scene()
    torso = build_torso_head_object()
    eyes = build_eyes_object()
    ua_l = build_upper_arm_object(-1.0)
    ua_r = build_upper_arm_object(+1.0)
    fa_l = build_forearm_fist_object(-1.0)
    fa_r = build_forearm_fist_object(+1.0)

    parts = [torso, eyes, ua_l, ua_r, fa_l, fa_r]
    export_djinn_glb(parts)

    if not skip_preview:
        render_previews(parts)


if __name__ == "__main__":
    main()
