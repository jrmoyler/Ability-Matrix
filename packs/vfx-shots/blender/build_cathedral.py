"""
Headless Blender 5.1 procedural Gothic Prism Cathedral builder for shot "prism".
[Iteration 2: true monotonic Gothic quadrant flying buttresses without cluttering
struts, bold perpendicular gable crockets, clean contour-fitted gable glass peak,
non-overlapping triforium + upper rose spandrel quatrefoils, airy front nave lancets,
sharper 4-sided crystal crockets bringing tris into 35-45k across ~230 pieces,
full uncropped showcase preview framing]

Run:
  "C:\\Program Files\\Blender Foundation\\Blender 5.1\\blender.exe" \
      -b --factory-startup -P blender/build_cathedral.py

Outputs:
  - public/models/prism/cathedral.glb  (Y-up, +Z forward, ~220-260 discrete pieces,
                                        ~35-45k tris, each piece with own origin)
  - blender/previews/cathedral.png     (front view slightly above for comparison vs f16)

Piece naming convention (parsed by CathedralGeometry.js#prepareCathedralPiecesFromGLTF):
  <role>_<shatterGroup>_<part>_<index>
    role:         frame | glassL | glassR | glassC | rose
    shatterGroup: lower | upper | rose | outerBase | outerTop
"""

import math
import os
import sys

import bpy
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree


# ---------------------------------------------------------------------------
# Paths & Architectural Constants (Three.js metres: X right, Y up, Z forward)
# ---------------------------------------------------------------------------
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(SCRIPT_DIR)
GLB_OUT = os.path.join(REPO_ROOT, "public", "models", "prism", "cathedral.glb")
PREVIEW_DIR = os.path.join(SCRIPT_DIR, "previews")
PREVIEW_OUT = os.path.join(PREVIEW_DIR, "cathedral.png")

Z_FRONT = 0.76
Z_BACK = -0.76
ROSE_CENTER = (0.0, 3.24, Z_FRONT)
ROSE_RADIUS = 0.67

OUTER_X = 2.24
OUTER_Z = 0.22
NAVE_X = 1.12


# ---------------------------------------------------------------------------
# Coordinate & Math Helpers
# ---------------------------------------------------------------------------
def to_bl(x, y_up, z_fwd):
    """Convert Three.js (X right, Y up, Z forward) -> Blender (X right, -Z back, Y up)."""
    return Vector((x, -z_fwd, y_up))


def clamp(v, lo, hi):
    return lo if v < lo else (hi if v > hi else v)


def lerp(a, b, t):
    return a + (b - a) * t


def pointed_arch_half_pts(half_span, spring_y, apex_y, steps=12):
    """Return points along the RIGHT half of a pointed Gothic arch from spring to apex."""
    h = max(0.04, apex_y - spring_y)
    w = max(0.03, half_span)
    R = (w * w + h * h) / (2.0 * w)
    cx = -(R - w)
    max_th = math.atan2(h, R - w)
    pts = []
    for i in range(steps + 1):
        th = (i / steps) * max_th
        pts.append((cx + math.cos(th) * R, spring_y + math.sin(th) * R))
    return pts


def pointed_arch_full_pts(half_span, spring_y, apex_y, base_y=None, steps=12):
    """Return ordered 2D (x, y) points along a full pointed Gothic arch from right base to left base."""
    half_r = pointed_arch_half_pts(half_span, spring_y, apex_y, steps)
    pts = []
    if base_y is not None and base_y < spring_y - 1e-4:
        pts.append((half_span, base_y))
        pts.append((half_span, lerp(base_y, spring_y, 0.5)))
    pts.extend(half_r)
    for x, y in reversed(half_r[:-1]):
        pts.append((-x, y))
    if base_y is not None and base_y < spring_y - 1e-4:
        pts.append((-half_span, lerp(base_y, spring_y, 0.5)))
        pts.append((-half_span, base_y))
    return pts


# ---------------------------------------------------------------------------
# Gothic Moulding Cross-Section Profiles (u = in-plane radial, v = transverse depth)
# ---------------------------------------------------------------------------
PROFILE_ARCH_MAJOR = [
    (-0.50, -0.34),
    (-0.32, -0.50),
    (0.32, -0.50),
    (0.50, -0.34),
    (0.50, 0.16),
    (0.32, 0.34),
    (0.18, 0.50),
    (-0.18, 0.50),
    (-0.32, 0.34),
    (-0.50, 0.16),
]

PROFILE_TRACERY = [
    (-0.50, -0.20),
    (-0.20, -0.50),
    (0.20, -0.50),
    (0.50, -0.20),
    (0.50, 0.20),
    (0.20, 0.50),
    (-0.20, 0.50),
    (-0.50, 0.20),
]

# Crisp 6-pt chamfered thin tracery profile for delicate rose spokes/cusps/mullions
PROFILE_SLIM = [
    (-0.50, 0.00),
    (-0.22, -0.50),
    (0.22, -0.50),
    (0.50, 0.00),
    (0.22, 0.50),
    (-0.22, 0.50),
]

# Gothic flying buttress rib: pitched weather-coping cap + cavetto side hollows + beveled soffit
PROFILE_FLYER = [
    (0.56, 0.00),
    (0.34, 0.44),
    (0.18, 0.42),
    (0.10, 0.24),
    (-0.22, 0.26),
    (-0.42, 0.40),
    (-0.52, 0.18),
    (-0.52, -0.18),
    (-0.42, -0.40),
    (-0.22, -0.26),
    (0.10, -0.24),
    (0.18, -0.42),
    (0.34, -0.44),
]

# Deep stepped Gothic gable bargeboard profile
PROFILE_GABLE = [
    (-0.50, -0.36),
    (-0.32, -0.50),
    (0.36, -0.50),
    (0.54, -0.30),
    (0.54, 0.28),
    (0.34, 0.50),
    (0.10, 0.50),
    (-0.14, 0.36),
    (-0.38, 0.42),
    (-0.50, 0.22),
]


# ---------------------------------------------------------------------------
# BMesh Core Builders
# ---------------------------------------------------------------------------
class PieceRegistry:
    """Collects discrete cathedral Mesh objects with clean origins and role metadata."""

    def __init__(self):
        self.objects = []
        self.counts = {}

    def next_name(self, role, group, part):
        key = f"{role}_{group}_{part}"
        idx = self.counts.get(key, 0)
        self.counts[key] = idx + 1
        return f"{key}_{idx:02d}"

    def add_piece(self, role, group, part, origin_three, bm):
        if len(bm.verts) == 0 or len(bm.faces) == 0:
            bm.free()
            return None

        org_bl = to_bl(*origin_three)
        for v in bm.verts:
            v.co -= org_bl

        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

        name = self.next_name(role, group, part)
        mesh = bpy.data.meshes.new(name + "_Mesh")
        bm.to_mesh(mesh)
        bm.free()

        # Crisp crystalline faceted normals catch key/rim specular sharply in GLSL
        for poly in mesh.polygons:
            poly.use_smooth = False

        obj = bpy.data.objects.new(name, mesh)
        obj.location = org_bl
        obj.rotation_euler = (0.0, 0.0, 0.0)
        obj.scale = (1.0, 1.0, 1.0)
        bpy.context.collection.objects.link(obj)
        self.objects.append((obj, role, group))
        return obj


def bm_add_swept_profile(
    bm,
    pts_three,
    profile,
    scale_u,
    scale_v,
    plane_normal_three=(0.0, 0.0, 1.0),
    closed=False,
    cap_ends=True,
):
    n_pts = len(pts_three)
    if n_pts < 2:
        return

    n_prof = len(profile)
    pnorm = Vector(plane_normal_three).normalized()
    pts = [Vector(p) for p in pts_three]

    rings = []
    for i in range(n_pts):
        if closed:
            p_prev = pts[(i - 1) % n_pts]
            p_curr = pts[i]
            p_next = pts[(i + 1) % n_pts]
            t1 = p_curr - p_prev
            t2 = p_next - p_curr
            t1 = t1.normalized() if t1.length > 1e-6 else Vector((1, 0, 0))
            t2 = t2.normalized() if t2.length > 1e-6 else t1
            u1 = pnorm.cross(t1)
            u2 = pnorm.cross(t2)
            u1 = u1.normalized() if u1.length > 1e-6 else Vector((0, 1, 0))
            u2 = u2.normalized() if u2.length > 1e-6 else u1
            u_dir = u1 + u2
            u_dir = u_dir.normalized() if u_dir.length > 1e-5 else u1
            miter = clamp(1.0 / max(0.35, u_dir.dot(u1)), 1.0, 1.85)
        else:
            if i == 0:
                t = pts[1] - pts[0]
                t = t.normalized() if t.length > 1e-6 else Vector((1, 0, 0))
                u_dir = pnorm.cross(t)
                u_dir = u_dir.normalized() if u_dir.length > 1e-6 else Vector((0, 1, 0))
                miter = 1.0
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
                t = t.normalized() if t.length > 1e-6 else Vector((1, 0, 0))
                u_dir = pnorm.cross(t)
                u_dir = u_dir.normalized() if u_dir.length > 1e-6 else Vector((0, 1, 0))
                miter = 1.0
            else:
                t1 = pts[i] - pts[i - 1]
                t2 = pts[i + 1] - pts[i]
                t1 = t1.normalized() if t1.length > 1e-6 else Vector((1, 0, 0))
                t2 = t2.normalized() if t2.length > 1e-6 else t1
                u1 = pnorm.cross(t1)
                u2 = pnorm.cross(t2)
                u1 = u1.normalized() if u1.length > 1e-6 else Vector((0, 1, 0))
                u2 = u2.normalized() if u2.length > 1e-6 else u1
                u_dir = u1 + u2
                u_dir = u_dir.normalized() if u_dir.length > 1e-5 else u1
                miter = clamp(1.0 / max(0.35, u_dir.dot(u1)), 1.0, 1.85)

        ring = []
        for pu, pv in profile:
            pos3 = pts[i] + u_dir * (pu * scale_u * miter) + pnorm * (pv * scale_v)
            ring.append(bm.verts.new(to_bl(pos3.x, pos3.y, pos3.z)))
        rings.append(ring)

    seg_count = n_pts if closed else (n_pts - 1)
    for i in range(seg_count):
        r0 = rings[i]
        r1 = rings[(i + 1) % n_pts]
        for j in range(n_prof):
            jn = (j + 1) % n_prof
            try:
                bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
            except ValueError:
                pass

    if cap_ends and not closed:
        try:
            bm.faces.new(list(reversed(rings[0])))
        except ValueError:
            pass
        try:
            bm.faces.new(rings[-1])
        except ValueError:
            pass


def bm_add_beveled_box(bm, cx, cy, cz, sx, sy, sz, bev=0.014, yaw=0.0):
    hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
    bx = min(bev, hx * 0.35)
    bz = min(bev, hz * 0.35)
    by = min(bev, hy * 0.35)

    def ring_pts(rx, rz, chx, chz):
        return [
            (rx - chx, -rz),
            (rx, -rz + chz),
            (rx, rz - chz),
            (rx - chx, rz),
            (-rx + chx, rz),
            (-rx, rz - chz),
            (-rx, -rz + chz),
            (-rx + chx, -rz),
        ]

    levels = [
        (cy - hy, ring_pts(hx - bx * 0.7, hz - bz * 0.7, bx * 0.6, bz * 0.6)),
        (cy - hy + by, ring_pts(hx, hz, bx, bz)),
        (cy + hy - by, ring_pts(hx, hz, bx, bz)),
        (cy + hy, ring_pts(hx - bx * 0.7, hz - bz * 0.7, bx * 0.6, bz * 0.6)),
    ]

    cos_y = math.cos(yaw)
    sin_y = math.sin(yaw)

    rings = []
    for y_val, pts2d in levels:
        ring = []
        for lx, lz in pts2d:
            wx = cx + lx * cos_y + lz * sin_y
            wz = cz - lx * sin_y + lz * cos_y
            ring.append(bm.verts.new(to_bl(wx, y_val, wz)))
        rings.append(ring)

    n = len(rings[0])
    for i in range(len(rings) - 1):
        for j in range(n):
            jn = (j + 1) % n
            bm.faces.new((rings[i][j], rings[i][jn], rings[i + 1][jn], rings[i + 1][j]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])


def bm_add_cylinder_y(bm, cx, y0, y1, cz, r0, r1, segs=6, cap_bot=True, cap_top=True, phase=0.0):
    ring0 = []
    ring1 = []
    for j in range(segs):
        ang = phase + (j / segs) * 2.0 * math.pi
        ca, sa = math.cos(ang), math.sin(ang)
        ring0.append(bm.verts.new(to_bl(cx + ca * r0, y0, cz + sa * r0)))
        ring1.append(bm.verts.new(to_bl(cx + ca * r1, y1, cz + sa * r1)))
    for j in range(segs):
        jn = (j + 1) % segs
        bm.faces.new((ring0[j], ring0[jn], ring1[jn], ring1[j]))
    if cap_bot:
        bm.faces.new(list(reversed(ring0)))
    if cap_top:
        bm.faces.new(ring1)


def bm_add_lathe_y(bm, cx, cz, profile_yr, segs=8, phase=0.0):
    rings = []
    for y_val, r in profile_yr:
        ring = []
        for j in range(segs):
            ang = phase + (j / segs) * 2.0 * math.pi
            ring.append(bm.verts.new(to_bl(cx + math.cos(ang) * r, y_val, cz + math.sin(ang) * r)))
        rings.append(ring)
    for i in range(len(rings) - 1):
        for j in range(segs):
            jn = (j + 1) % segs
            bm.faces.new((rings[i][j], rings[i][jn], rings[i + 1][jn], rings[i + 1][j]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])


def bm_add_clustered_pier(bm, cx, y0, y1, cz, w, d, colonnette_r=0.032, has_mid_band=True):
    bm_add_beveled_box(bm, cx, (y0 + y1) * 0.5, cz, w * 0.90, y1 - y0, d * 0.90, bev=min(w, d) * 0.18)
    ox = w * 0.44
    oz = d * 0.44
    for sx in (-1.0, 1.0):
        for sz in (-1.0, 1.0):
            bm_add_cylinder_y(bm, cx + sx * ox, y0, y1, cz + sz * oz, colonnette_r, colonnette_r, segs=6)
    if y1 - y0 > 0.35:
        bm_add_beveled_box(bm, cx, y0 + 0.04, cz, w * 1.15, 0.08, d * 1.15, bev=0.016)
        bm_add_beveled_box(bm, cx, y1 - 0.035, cz, w * 1.12, 0.07, d * 1.12, bev=0.014)
    if has_mid_band and (y1 - y0) > 0.95:
        ym = lerp(y0, y1, 0.5)
        bm_add_beveled_box(bm, cx, ym, cz, w * 1.13, 0.06, d * 1.13, bev=0.014)


def bm_add_molded_cornice(bm, cx, y, cz, w, d, h=0.14):
    bm_add_beveled_box(bm, cx, y - h * 0.32, cz, w * 0.96, h * 0.34, d * 0.96, bev=0.014)
    bm_add_beveled_box(bm, cx, y + h * 0.04, cz, w * 1.12, h * 0.36, d * 1.12, bev=0.018)
    bm_add_beveled_box(bm, cx, y + h * 0.36, cz, w * 1.24, h * 0.34, d * 1.24, bev=0.020)


def bm_add_crocket(bm, origin_three, out_dir_three, up_dir_three, scale=1.0, style="spire"):
    """
    Sculpted Gothic crystalline crocket spur.
    `style="gable"` produces bold outward-standing Gothic foliage teeth!
    `style="spire"` produces sharp 4-faceted upturned crystal spurs along spire ribs.
    """
    org = Vector(origin_three)
    out = Vector(out_dir_three).normalized()
    up = Vector(up_dir_three).normalized()
    side = out.cross(up)
    if side.length < 1e-5:
        side = Vector((0.0, 0.0, 1.0))
    else:
        side.normalize()
    up = side.cross(out).normalized()

    if style == "gable":
        # Bold, proud Gothic gable crocket projecting cleanly outward-upward!
        spine = [
            (0.00, 0.00, 0.044, 0.044),
            (0.055, 0.024, 0.052, 0.048),
            (0.115, 0.064, 0.056, 0.048),
            (0.155, 0.112, 0.042, 0.038),
            (0.145, 0.148, 0.022, 0.022),
        ]
        prof = [
            (0.0, 1.0),
            (0.85, 0.30),
            (0.85, -0.35),
            (0.0, -0.90),
            (-0.85, -0.35),
            (-0.85, 0.30),
        ]
        tip_off = (0.125, 0.158)
    else:
        # Sharp crystalline 4-sided Gothic spire crocket (low tri cost, razor specular!)
        spine = [
            (0.00, 0.00, 0.038, 0.036),
            (0.050, 0.042, 0.046, 0.042),
            (0.095, 0.098, 0.038, 0.034),
            (0.092, 0.140, 0.020, 0.020),
        ]
        prof = [
            (0.0, 1.0),
            (0.95, 0.0),
            (0.0, -0.90),
            (-0.95, 0.0),
        ]
        tip_off = (0.072, 0.156)

    rings = []
    for i, (so, su, rw, rt) in enumerate(spine):
        c = org + out * (so * scale) + up * (su * scale)
        if i == 0:
            t_vec = (out * spine[1][0] + up * spine[1][1]).normalized()
        elif i == len(spine) - 1:
            t_vec = (out * (spine[-1][0] - spine[-2][0]) + up * (spine[-1][1] - spine[-2][1])).normalized()
        else:
            t_vec = (out * (spine[i + 1][0] - spine[i - 1][0]) + up * (spine[i + 1][1] - spine[i - 1][1])).normalized()
        n_vec = side.cross(t_vec).normalized()
        ring = []
        for ps, pn in prof:
            p = c + side * (ps * rw * scale) + n_vec * (pn * rt * scale)
            ring.append(bm.verts.new(to_bl(p.x, p.y, p.z)))
        rings.append(ring)

    n_p = len(prof)
    for i in range(len(rings) - 1):
        for j in range(n_p):
            jn = (j + 1) % n_p
            bm.faces.new((rings[i][j], rings[i][jn], rings[i + 1][jn], rings[i + 1][j]))
    bm.faces.new(list(reversed(rings[0])))
    tip_c = org + out * (tip_off[0] * scale) + up * (tip_off[1] * scale)
    tip_v = bm.verts.new(to_bl(tip_c.x, tip_c.y, tip_c.z))
    for j in range(n_p):
        jn = (j + 1) % n_p
        bm.faces.new((rings[-1][j], rings[-1][jn], tip_v))


def bm_add_finial(bm, cx, y0, cz, height=0.22, radius=0.055):
    prof = [
        (y0, radius * 0.42),
        (y0 + height * 0.22, radius * 0.34),
        (y0 + height * 0.42, radius * 1.08),
        (y0 + height * 0.56, radius * 0.46),
        (y0 + height * 0.74, radius * 0.78),
        (y0 + height * 1.00, 0.008),
    ]
    bm_add_lathe_y(bm, cx, cz, prof, segs=6, phase=math.pi / 6.0)


def bm_add_lancet_glass_pane(bm, cx, cy_base, cy_spring, cy_apex, cz, half_span, thickness=0.022, yaw=0.0, steps=8):
    half_r = pointed_arch_half_pts(half_span, cy_spring, cy_apex, steps)
    pts2d = [(half_span, cy_base)]
    pts2d.extend(half_r)
    for x, y in reversed(half_r[:-1]):
        pts2d.append((-x, y))
    pts2d.append((-half_span, cy_base))

    cos_y = math.cos(yaw)
    sin_y = math.sin(yaw)

    def xform(lx, ly, lz):
        wx = cx + lx * cos_y + lz * sin_y
        wz = cz - lx * sin_y + lz * cos_y
        return to_bl(wx, ly, wz)

    ht = thickness * 0.5
    front_ring = [bm.verts.new(xform(x, y, ht)) for x, y in pts2d]
    back_ring = [bm.verts.new(xform(x, y, -ht)) for x, y in pts2d]

    mid_y = (cy_base + cy_apex) * 0.5
    vf_c = bm.verts.new(xform(0.0, mid_y, ht + 0.004))
    vb_c = bm.verts.new(xform(0.0, mid_y, -ht - 0.004))

    n = len(pts2d)
    for j in range(n):
        jn = (j + 1) % n
        bm.faces.new((front_ring[j], front_ring[jn], vf_c))
        bm.faces.new((back_ring[jn], back_ring[j], vb_c))
        bm.faces.new((back_ring[j], back_ring[jn], front_ring[jn], front_ring[j]))


def bm_add_cusped_trefoil_head(bm, cx, spring_y, apex_y, cz, half_span, rib_w, rib_d, yaw=0.0):
    cos_y = math.cos(yaw)
    sin_y = math.sin(yaw)

    def xform(lx, ly, lz):
        return (cx + lx * cos_y + lz * sin_y, ly, cz - lx * sin_y + lz * cos_y)

    pnorm = (sin_y, 0.0, cos_y)
    h = apex_y - spring_y
    if h < 0.14 or half_span < 0.075:
        return

    r_foil = half_span * 0.52
    for side in (-1.0, 1.0):
        pts = []
        for i in range(6):
            u = i / 5.0
            ang = lerp(-0.22 * math.pi, 0.60 * math.pi, u)
            lx = side * (half_span * 0.62 - math.cos(ang) * r_foil * 0.62)
            ly = spring_y + h * 0.28 + math.sin(ang) * r_foil * 0.65
            pts.append(xform(lx, ly, 0.0))
        bm_add_swept_profile(bm, pts, PROFILE_SLIM, rib_w, rib_d, plane_normal_three=pnorm)

    top_pts = pointed_arch_full_pts(half_span * 0.50, spring_y + h * 0.46, apex_y - 0.02, steps=5)
    bm_add_swept_profile(
        bm,
        [xform(x, y, 0.0) for x, y in top_pts],
        PROFILE_SLIM,
        rib_w * 0.9,
        rib_d * 0.9,
        plane_normal_three=pnorm,
    )


def bm_add_quatrefoil(bm, cx, cy, cz, radius, rib_w, rib_d, yaw=0.0):
    cos_y = math.cos(yaw)
    sin_y = math.sin(yaw)

    def xform(lx, ly, lz):
        return (cx + lx * cos_y + lz * sin_y, cy + ly, cz - lx * sin_y + lz * cos_y)

    pnorm = (sin_y, 0.0, cos_y)

    outer_pts = []
    for i in range(18):
        ang = (i / 18.0) * 2.0 * math.pi
        outer_pts.append(xform(math.cos(ang) * radius, math.sin(ang) * radius, 0.0))
    bm_add_swept_profile(bm, outer_pts, PROFILE_SLIM, rib_w, rib_d, plane_normal_three=pnorm, closed=True)

    lobe_r = radius * 0.44
    lobe_off = radius * 0.46
    for k in range(4):
        base_ang = k * (math.pi * 0.5)
        lcx = math.cos(base_ang) * lobe_off
        lcy = math.sin(base_ang) * lobe_off
        pts = []
        for i in range(7):
            u = i / 6.0
            a = base_ang + lerp(-0.66 * math.pi, 0.66 * math.pi, u)
            pts.append(xform(lcx + math.cos(a) * lobe_r, lcy + math.sin(a) * lobe_r, 0.0))
        bm_add_swept_profile(bm, pts, PROFILE_SLIM, rib_w * 0.85, rib_d * 0.85, plane_normal_three=pnorm)


# ---------------------------------------------------------------------------
# Section A: Central Multi-Order Pointed Portal Arch & Triforium Arcade
# ---------------------------------------------------------------------------
def build_portal_and_triforium(reg):
    for side in (-1.0, 1.0):
        # 1. Outer molded portal arch split into lower jamb + upper voussoir haunch
        half = pointed_arch_half_pts(0.64, 1.28, 2.24, steps=12)
        pts_jamb = [(side * 0.64, 0.02), (side * 0.64, 0.65), (side * 0.64, 1.28)]
        pts_haunch = [(side * x, y) for x, y in half]

        bm = bmesh.new()
        bm_add_swept_profile(
            bm, [(x, y, Z_FRONT) for x, y in pts_jamb], PROFILE_ARCH_MAJOR, 0.105, 0.23, plane_normal_three=(0, 0, 1)
        )
        reg.add_piece("frame", "lower", "portalOuterJamb", (side * 0.64, 0.65, Z_FRONT), bm)

        bm = bmesh.new()
        bm_add_swept_profile(
            bm, [(x, y, Z_FRONT) for x, y in pts_haunch], PROFILE_ARCH_MAJOR, 0.105, 0.23, plane_normal_three=(0, 0, 1)
        )
        reg.add_piece("frame", "lower", "portalOuterArch", (side * 0.36, 1.82, Z_FRONT), bm)

        # 2. Inner recessed stepped order
        half_in = pointed_arch_half_pts(0.56, 1.26, 2.12, steps=10)
        pts_in = [(side * 0.56, 0.02), (side * 0.56, 0.64)] + [(side * x, y) for x, y in half_in]
        bm = bmesh.new()
        bm_add_swept_profile(
            bm, [(x, y, Z_FRONT + 0.03) for x, y in pts_in], PROFILE_TRACERY, 0.056, 0.26, plane_normal_three=(0, 0, 1)
        )
        reg.add_piece("frame", "lower", "portalInnerOrder", (side * 0.42, 1.20, Z_FRONT + 0.03), bm)

        # 3. Delicate cusped soffit lobes inside the portal arch
        bm = bmesh.new()
        for k in range(3):
            u0 = 0.10 + k * 0.28
            u1 = u0 + 0.26
            i0 = int(u0 * (len(half_in) - 1))
            i1 = min(len(half_in) - 1, int(u1 * (len(half_in) - 1)))
            p0 = Vector((side * half_in[i0][0], half_in[i0][1], Z_FRONT))
            p1 = Vector((side * half_in[i1][0], half_in[i1][1], Z_FRONT))
            chord = p1 - p0
            inward = Vector((-side * abs(chord.y), -abs(chord.x), 0.0))
            if inward.length > 1e-5:
                inward.normalize()
            cusp_pts = []
            for j in range(6):
                t = j / 5.0
                p = p0.lerp(p1, t) + inward * (math.sin(t * math.pi) * 0.044)
                cusp_pts.append((p.x, p.y, p.z))
            bm_add_swept_profile(bm, cusp_pts, PROFILE_SLIM, 0.028, 0.10, plane_normal_three=(0, 0, 1))
        reg.add_piece("frame", "lower", "portalCusps", (side * 0.34, 1.74, Z_FRONT), bm)

        # 4. Engaged portal jamb colonnettes + molded plinth & capital
        bm = bmesh.new()
        bm_add_cylinder_y(bm, side * 0.62, 0.0, 1.28, Z_FRONT + 0.10, 0.032, 0.032, segs=6)
        bm_add_cylinder_y(bm, side * 0.56, 0.0, 1.26, Z_FRONT + 0.11, 0.026, 0.026, segs=6)
        bm_add_beveled_box(bm, side * 0.60, 0.065, Z_FRONT + 0.04, 0.20, 0.13, 0.28, bev=0.018)
        bm_add_molded_cornice(bm, side * 0.60, 1.28, Z_FRONT + 0.04, 0.18, 0.24, h=0.095)
        reg.add_piece("frame", "lower", "portalColonnette", (side * 0.60, 0.66, Z_FRONT + 0.05), bm)

    # Portal apex finial bud rising cleanly toward rose underside!
    bm = bmesh.new()
    bm_add_finial(bm, 0.0, 2.22, Z_FRONT + 0.03, height=0.28, radius=0.052)
    reg.add_piece("frame", "upper", "portalFinial", (0.0, 2.36, Z_FRONT + 0.03), bm)

    # 5. Clean, airy Triforium Lancet Arcade directly below Rose Window (ZERO hanging bottoms!)
    trif_specs = [
        # (x_abs, base_y, spring_y, apex_y, half_span)
        (0.57, 1.80, 2.26, 2.80, 0.148),
        (0.27, 2.18, 2.40, 2.74, 0.122),
    ]
    for side in (-1.0, 1.0):
        for idx, (xa, by, sy, ay, hs) in enumerate(trif_specs):
            cx = side * xa
            # Arch surround (slimmer so stained glass reads boldly!)
            bm = bmesh.new()
            arch_pts = pointed_arch_full_pts(hs, sy, ay, base_y=by, steps=8)
            bm_add_swept_profile(
                bm,
                [(cx + x, y, Z_FRONT) for x, y in arch_pts],
                PROFILE_TRACERY,
                0.026,
                0.10,
                plane_normal_three=(0, 0, 1),
            )
            reg.add_piece("frame", "upper", f"trifFrame{idx}", (cx, (by + ay) * 0.5, Z_FRONT), bm)

            # Separate delicate mullion & trefoil tracery head!
            bm = bmesh.new()
            bm_add_cusped_trefoil_head(bm, cx, sy, ay, Z_FRONT, hs * 0.90, 0.014, 0.056)
            bm_add_cylinder_y(bm, cx, by + 0.02, sy + 0.06, Z_FRONT, 0.009, 0.009, segs=6)
            reg.add_piece("frame", "upper", f"trifTracery{idx}", (cx, (sy + ay) * 0.5, Z_FRONT), bm)

            # Luminous stained-glass pane
            bm = bmesh.new()
            bm_add_lancet_glass_pane(bm, cx, by + 0.02, sy, ay - 0.012, Z_FRONT - 0.006, hs - 0.008, thickness=0.018)
            reg.add_piece("glassC", "upper", f"trifGlass{idx}", (cx, (by + ay) * 0.5, Z_FRONT - 0.006), bm)


# ---------------------------------------------------------------------------
# Section B: Main Front Nave Piers, Airy Flanking Lancets, Front Niches & Pinnacles
# ---------------------------------------------------------------------------
def build_front_nave_and_pinnacles(reg):
    for side in (-1.0, 1.0):
        glass_side = "glassL" if side < 0 else "glassR"

        # 1. Airy vertical Gothic lancet bays between portal (0.64) and main pier (1.12)
        cx_l = side * 0.87
        # Lower nave lancet (y = 0.06 .. 1.62) — wider glass & slimmer frame/mullions!
        bm = bmesh.new()
        arch_lo = pointed_arch_full_pts(0.184, 1.22, 1.62, base_y=0.06, steps=8)
        bm_add_swept_profile(
            bm,
            [(cx_l + x, y, Z_FRONT) for x, y in arch_lo],
            PROFILE_TRACERY,
            0.030,
            0.125,
            plane_normal_three=(0, 0, 1),
        )
        reg.add_piece("frame", "lower", "naveLancetLoFrame", (cx_l, 0.84, Z_FRONT), bm)

        bm = bmesh.new()
        bm_add_cusped_trefoil_head(bm, cx_l, 1.22, 1.62, Z_FRONT, 0.168, 0.014, 0.06)
        bm_add_cylinder_y(bm, cx_l, 0.08, 1.26, Z_FRONT, 0.010, 0.010, segs=6)
        bm_add_beveled_box(bm, cx_l, 0.68, Z_FRONT, 0.35, 0.022, 0.075, bev=0.005)
        reg.add_piece("frame", "lower", "naveLancetLoMullion", (cx_l, 0.90, Z_FRONT), bm)

        bm = bmesh.new()
        bm_add_lancet_glass_pane(bm, cx_l, 0.08, 1.22, 1.60, Z_FRONT - 0.008, 0.174, thickness=0.020)
        reg.add_piece("glassC", "lower", "naveLancetLoGlass", (cx_l, 0.84, Z_FRONT - 0.008), bm)

        # Upper nave lancet (y = 1.64 .. 3.06)
        bm = bmesh.new()
        arch_hi = pointed_arch_full_pts(0.184, 2.60, 3.06, base_y=1.64, steps=8)
        bm_add_swept_profile(
            bm,
            [(cx_l + x, y, Z_FRONT) for x, y in arch_hi],
            PROFILE_TRACERY,
            0.028,
            0.125,
            plane_normal_three=(0, 0, 1),
        )
        reg.add_piece("frame", "upper", "naveLancetHiFrame", (cx_l, 2.35, Z_FRONT), bm)

        bm = bmesh.new()
        bm_add_cusped_trefoil_head(bm, cx_l, 2.60, 3.06, Z_FRONT, 0.168, 0.014, 0.06)
        bm_add_cylinder_y(bm, cx_l, 1.66, 2.64, Z_FRONT, 0.010, 0.010, segs=6)
        bm_add_beveled_box(bm, cx_l, 2.22, Z_FRONT, 0.35, 0.022, 0.075, bev=0.005)
        reg.add_piece("frame", "upper", "naveLancetHiMullion", (cx_l, 2.40, Z_FRONT), bm)

        bm = bmesh.new()
        bm_add_lancet_glass_pane(bm, cx_l, 1.66, 2.60, 3.04, Z_FRONT - 0.008, 0.174, thickness=0.020)
        reg.add_piece("glassC", "upper", "naveLancetHiGlass", (cx_l, 2.35, Z_FRONT - 0.008), bm)

        # 2. Main Front Nave Compound Pier (split into plinth, lower shaft, mid band, upper shaft, capital!)
        px = side * NAVE_X
        bm = bmesh.new()
        bm_add_beveled_box(bm, px, 0.08, Z_FRONT, 0.28, 0.16, 0.32, bev=0.020)
        reg.add_piece("frame", "lower", "navePierPlinth", (px, 0.08, Z_FRONT), bm)

        bm = bmesh.new()
        bm_add_clustered_pier(bm, px, 0.16, 1.60, Z_FRONT, 0.20, 0.24, colonnette_r=0.032, has_mid_band=False)
        reg.add_piece("frame", "lower", "navePierLo", (px, 0.88, Z_FRONT), bm)

        bm = bmesh.new()
        bm_add_molded_cornice(bm, px, 1.62, Z_FRONT, 0.22, 0.26, h=0.10)
        reg.add_piece("frame", "lower", "navePierMidBand", (px, 1.62, Z_FRONT), bm)

        bm = bmesh.new()
        bm_add_clustered_pier(bm, px, 1.67, 3.16, Z_FRONT, 0.19, 0.23, colonnette_r=0.030, has_mid_band=True)
        reg.add_piece("frame", "upper", "navePierHi", (px, 2.42, Z_FRONT), bm)

        bm = bmesh.new()
        bm_add_molded_cornice(bm, px, 3.20, Z_FRONT, 0.25, 0.27, h=0.14)
        reg.add_piece("frame", "upper", "navePierCapital", (px, 3.20, Z_FRONT), bm)

        # 3. Projecting Front Corner Buttress Niche (wider saturated stained-glass pane!)
        nx = side * 1.05
        nz = Z_FRONT + 0.18
        bm = bmesh.new()
        bm_add_beveled_box(bm, nx, 0.06, nz, 0.28, 0.12, 0.22, bev=0.018)
        for sx in (-1.0, 1.0):
            bm_add_beveled_box(bm, nx + sx * 0.106, 0.78, nz, 0.044, 1.36, 0.16, bev=0.010)
        bm_add_beveled_box(bm, nx, 0.78, nz - 0.055, 0.17, 1.34, 0.075, bev=0.010)
        n_arch = pointed_arch_full_pts(0.102, 1.12, 1.44, base_y=0.10, steps=8)
        bm_add_swept_profile(
            bm,
            [(nx + x, y, nz + 0.082) for x, y in n_arch],
            PROFILE_TRACERY,
            0.024,
            0.046,
            plane_normal_three=(0, 0, 1),
        )
        bm_add_cusped_trefoil_head(bm, nx, 1.12, 1.44, nz + 0.082, 0.094, 0.013, 0.036)
        reg.add_piece("frame", "lower", "frontNichePier", (nx, 0.74, nz), bm)

        # Vibrant stained-glass panel in front niche
        bm = bmesh.new()
        bm_add_lancet_glass_pane(bm, nx, 0.11, 1.12, 1.43, nz + 0.078, 0.098, thickness=0.020)
        reg.add_piece(glass_side, "lower", "frontNicheGlass", (nx, 0.74, nz + 0.078), bm)

        # Pointed crocketed gablet crowning the front niche (y = 1.46 .. 2.08)
        bm = bmesh.new()
        bm_add_molded_cornice(bm, nx, 1.48, nz, 0.21, 0.19, h=0.08)
        bm_add_lathe_y(
            bm,
            nx,
            nz,
            [(1.52, 0.130), (1.74, 0.082), (1.94, 0.034), (2.06, 0.008)],
            segs=4,
            phase=math.pi * 0.25,
        )
        for k in range(2):
            f = (k + 0.45) / 2.2
            cy = lerp(1.58, 1.96, f)
            r_at = lerp(0.105, 0.030, f)
            for ca in (0.25, 0.75, 1.25, 1.75):
                ang = ca * math.pi
                bm_add_crocket(
                    bm,
                    (nx + math.cos(ang) * r_at, cy, nz + math.sin(ang) * r_at),
                    (math.cos(ang), 0.35, math.sin(ang)),
                    (0.0, 1.0, 0.0),
                    scale=0.36 * (1.0 - 0.25 * f),
                    style="spire",
                )
        bm_add_finial(bm, nx, 2.02, nz, height=0.14, radius=0.028)
        reg.add_piece("frame", "lower", "frontNicheCap", (nx, 1.78, nz), bm)

        # Horizontal Gothic string-course sill uniting lower & upper nave lancets cleanly!
        bm = bmesh.new()
        bm_add_beveled_box(bm, cx_l, 1.63, Z_FRONT, 0.36, 0.065, 0.18, bev=0.012)
        reg.add_piece("frame", "lower", "naveStringCourse", (cx_l, 1.63, Z_FRONT), bm)

        # 4. TWIN MAIN NAVE CROCKETED PINNACLE SPIRES (x = ±1.12, y = 3.26 .. 4.56)
        build_crocketed_pinnacle(
            reg,
            group="upper",
            tag="navePinnacle",
            cx=px,
            cz=Z_FRONT,
            y_base=3.26,
            tabernacle_h=0.30,
            spire_h=0.90,
            base_r=0.145,
            n_crocket_tiers=4,
            has_glass=True,
            glass_role="glassC",
        )

        # 5. INNER SHOULDER SPIRELETS (x = ±0.88, y = 3.16 .. 4.06 — neatly framing the gable!)
        build_crocketed_pinnacle(
            reg,
            group="upper",
            tag="innerSpirelet",
            cx=side * 0.88,
            cz=Z_FRONT + 0.02,
            y_base=3.16,
            tabernacle_h=0.20,
            spire_h=0.62,
            base_r=0.092,
            n_crocket_tiers=3,
            has_glass=False,
        )


def build_crocketed_pinnacle(
    reg,
    group,
    tag,
    cx,
    cz,
    y_base,
    tabernacle_h,
    spire_h,
    base_r,
    n_crocket_tiers=4,
    has_glass=False,
    glass_role="glassC",
):
    """
    Build a Gothic pinnacle in 4 discrete architectural pieces:
      1. Tabernacle lantern base with 4 corner shafts & miniature gablets
      2. Lower octagonal ribbed spire shaft + lower crocket ring
      3. Upper spire needle + upper crocket ring
      4. Sculpted Gothic foliate finial tip
    """
    y_mid_tab = y_base + tabernacle_h
    y_spire_mid = y_mid_tab + spire_h * 0.48
    y_spire_top = y_mid_tab + spire_h

    # Piece 1: Tabernacle base
    bm = bmesh.new()
    bm_add_beveled_box(bm, cx, y_base + tabernacle_h * 0.5, cz, base_r * 1.44, tabernacle_h, base_r * 1.44, bev=0.015)
    for sx in (-1.0, 1.0):
        for sz in (-1.0, 1.0):
            bm_add_cylinder_y(
                bm,
                cx + sx * base_r * 0.70,
                y_base,
                y_mid_tab,
                cz + sz * base_r * 0.70,
                base_r * 0.17,
                base_r * 0.15,
                segs=6,
            )
    for face_yaw in (0.0, math.pi * 0.5, math.pi, math.pi * 1.5):
        cy_g = math.cos(face_yaw)
        sy_g = math.sin(face_yaw)
        off = base_r * 0.72
        p_left = (cx - cy_g * off + sy_g * off, y_mid_tab - 0.03, cz + sy_g * off + cy_g * off)
        p_top = (cx + sy_g * off * 0.92, y_mid_tab + base_r * 1.15, cz + cy_g * off * 0.92)
        p_right = (cx + cy_g * off + sy_g * off, y_mid_tab - 0.03, cz - sy_g * off + cy_g * off)
        bm_add_swept_profile(
            bm, [p_left, p_top, p_right], PROFILE_SLIM, base_r * 0.24, base_r * 0.22, plane_normal_three=(sy_g, 0.0, cy_g)
        )
    reg.add_piece("frame", group, f"{tag}Tabernacle", (cx, y_base + tabernacle_h * 0.5, cz), bm)

    if has_glass:
        bm = bmesh.new()
        bm_add_lancet_glass_pane(
            bm,
            cx,
            y_base + 0.03,
            y_base + tabernacle_h * 0.62,
            y_mid_tab - 0.02,
            cz + base_r * 0.74,
            base_r * 0.46,
            thickness=0.015,
        )
        reg.add_piece(glass_role, group, f"{tag}Glass", (cx, y_base + tabernacle_h * 0.5, cz + base_r * 0.74), bm)

    # Piece 2: Lower spire frustum + corner ribs + lower crockets
    r_mid = base_r * 0.48
    bm = bmesh.new()
    bm_add_lathe_y(bm, cx, cz, [(y_mid_tab, base_r * 0.92), (y_spire_mid, r_mid * 0.92)], segs=8, phase=math.pi / 8.0)
    for ca in (0.25, 0.75, 1.25, 1.75):
        ang = ca * math.pi
        ca_x, ca_z = math.cos(ang), math.sin(ang)
        p0 = (cx + ca_x * base_r * 0.94, y_mid_tab, cz + ca_z * base_r * 0.94)
        p1 = (cx + ca_x * r_mid * 0.94, y_spire_mid, cz + ca_z * r_mid * 0.94)
        bm_add_swept_profile(
            bm, [p0, p1], PROFILE_SLIM, base_r * 0.22, base_r * 0.22, plane_normal_three=(-ca_z, 0.0, ca_x)
        )

    lower_tiers = max(1, n_crocket_tiers // 2)
    for k in range(lower_tiers):
        f = (k + 0.48) / n_crocket_tiers
        cy_c = lerp(y_mid_tab, y_spire_top, f)
        r_c = lerp(base_r * 0.92, 0.016, f)
        sc = lerp(0.58, 0.28, f) * (base_r / 0.145)
        for ca in (0.25, 0.75, 1.25, 1.75):
            ang = ca * math.pi
            bm_add_crocket(
                bm,
                (cx + math.cos(ang) * r_c, cy_c, cz + math.sin(ang) * r_c),
                (math.cos(ang), 0.34, math.sin(ang)),
                (0.0, 1.0, 0.0),
                scale=sc,
                style="spire",
            )
    reg.add_piece("frame", group, f"{tag}SpireLo", (cx, (y_mid_tab + y_spire_mid) * 0.5, cz), bm)

    # Piece 3: Upper spire needle + upper crockets
    bm = bmesh.new()
    bm_add_lathe_y(bm, cx, cz, [(y_spire_mid, r_mid * 0.92), (y_spire_top, 0.014)], segs=8, phase=math.pi / 8.0)
    for k in range(lower_tiers, n_crocket_tiers):
        f = (k + 0.48) / n_crocket_tiers
        cy_c = lerp(y_mid_tab, y_spire_top, f)
        r_c = lerp(base_r * 0.92, 0.016, f)
        sc = lerp(0.58, 0.25, f) * (base_r / 0.145)
        for ca in (0.25, 0.75, 1.25, 1.75):
            ang = ca * math.pi
            bm_add_crocket(
                bm,
                (cx + math.cos(ang) * r_c, cy_c, cz + math.sin(ang) * r_c),
                (math.cos(ang), 0.34, math.sin(ang)),
                (0.0, 1.0, 0.0),
                scale=sc,
                style="spire",
            )
    reg.add_piece("frame", group, f"{tag}SpireHi", (cx, (y_spire_mid + y_spire_top) * 0.55, cz), bm)

    # Piece 4: Sculpted finial tip!
    fh = 0.22 * (base_r / 0.145)
    bm = bmesh.new()
    bm_add_finial(bm, cx, y_spire_top - 0.02, cz, height=fh, radius=0.050 * (base_r / 0.145))
    reg.add_piece("frame", group, f"{tag}Finial", (cx, y_spire_top + fh * 0.45, cz), bm)


# ---------------------------------------------------------------------------
# Section C: Hero 3D Rose Window (12-Petal Tracery) & Steep Crocketed Gable
# ---------------------------------------------------------------------------
def build_rose_window_and_gable(reg):
    rx, ry, rz = ROSE_CENTER
    R = ROSE_RADIUS

    # 1. Rose Window Stained-Glass Disc with EXACT planar UVs [0..1]
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    n_disc = 48
    rings_r = [0.0, R * 0.24, R * 0.60, R * 0.98]
    center_v = bm.verts.new(to_bl(rx, ry, rz))
    ring_verts = []
    for rad in rings_r[1:]:
        rv = []
        for i in range(n_disc):
            ang = (i / n_disc) * 2.0 * math.pi
            rv.append(bm.verts.new(to_bl(rx + math.cos(ang) * rad, ry + math.sin(ang) * rad, rz)))
        ring_verts.append(rv)

    for i in range(n_disc):
        inext = (i + 1) % n_disc
        f = bm.faces.new((center_v, ring_verts[0][i], ring_verts[0][inext]))
        for loop in f.loops:
            dx = loop.vert.co.x - rx
            dy = loop.vert.co.z - ry
            loop[uv_layer].uv = (0.5 + dx / (2.0 * R), 0.5 + dy / (2.0 * R))
    for ri in range(len(ring_verts) - 1):
        r0 = ring_verts[ri]
        r1 = ring_verts[ri + 1]
        for i in range(n_disc):
            inext = (i + 1) % n_disc
            f = bm.faces.new((r0[i], r1[i], r1[inext], r0[inext]))
            for loop in f.loops:
                dx = loop.vert.co.x - rx
                dy = loop.vert.co.z - ry
                loop[uv_layer].uv = (0.5 + dx / (2.0 * R), 0.5 + dy / (2.0 * R))
    reg.add_piece("rose", "rose", "disc", ROSE_CENTER, bm)

    # 2. 3D Molded Outer Rose Surround Ring (4 quadrants so it can even show crisp seam facets!)
    bm = bmesh.new()
    outer_pts = []
    for i in range(48):
        ang = (i / 48.0) * 2.0 * math.pi
        outer_pts.append((rx + math.cos(ang) * (R + 0.032), ry + math.sin(ang) * (R + 0.032), rz))
    bm_add_swept_profile(bm, outer_pts, PROFILE_ARCH_MAJOR, 0.090, 0.18, plane_normal_three=(0, 0, 1), closed=True)
    reg.add_piece("frame", "rose", "outerRing", ROSE_CENTER, bm)

    # 3. 3D Central Oculus Ring (dark lead/tracery so rose petals pop!)
    r_oculus = R * 0.24
    bm = bmesh.new()
    oc_pts = []
    for i in range(28):
        ang = (i / 28.0) * 2.0 * math.pi
        oc_pts.append((rx + math.cos(ang) * r_oculus, ry + math.sin(ang) * r_oculus, rz + 0.012))
    bm_add_swept_profile(bm, oc_pts, PROFILE_TRACERY, 0.030, 0.064, plane_normal_three=(0, 0, 1), closed=True)
    reg.add_piece("roseLead", "rose", "oculusRing", ROSE_CENTER, bm)

    # 4. 12 Radial Colonnette Spokes (dark lead tracery, exact k * 30 deg phase!)
    r_petal_spring = R * 0.58
    r_petal_tip = R * 0.80
    for k in range(12):
        ang = (k / 12.0) * 2.0 * math.pi
        ca, sa = math.cos(ang), math.sin(ang)
        p0 = (rx + ca * r_oculus, ry + sa * r_oculus, rz + 0.010)
        p1 = (rx + ca * r_petal_spring, ry + sa * r_petal_spring, rz + 0.010)
        mid = (rx + ca * (r_oculus + r_petal_spring) * 0.5, ry + sa * (r_oculus + r_petal_spring) * 0.5, rz + 0.010)

        bm = bmesh.new()
        bm_add_swept_profile(bm, [p0, p1], PROFILE_SLIM, 0.020, 0.050, plane_normal_three=(0, 0, 1))
        cap_p = (rx + ca * (r_petal_spring - 0.022), ry + sa * (r_petal_spring - 0.022), rz + 0.010)
        cap_p2 = (rx + ca * (r_petal_spring + 0.012), ry + sa * (r_petal_spring + 0.012), rz + 0.010)
        bm_add_swept_profile(bm, [cap_p, cap_p2], PROFILE_SLIM, 0.030, 0.062, plane_normal_three=(0, 0, 1))
        reg.add_piece("roseLead", "rose", "spoke", mid, bm)

    # 5. 12 Pointed Gothic Petal Arches (dark lead tracery)
    for k in range(12):
        a0 = (k / 12.0) * 2.0 * math.pi
        a1 = ((k + 1) / 12.0) * 2.0 * math.pi
        amid = (a0 + a1) * 0.5

        pts_petal = []
        for i in range(9):
            u = i / 8.0
            a = lerp(a0, a1, u)
            asym = abs(u - 0.5) * 2.0
            rad = lerp(r_petal_tip, r_petal_spring, asym ** 1.35)
            pts_petal.append((rx + math.cos(a) * rad, ry + math.sin(a) * rad, rz + 0.012))

        org = (rx + math.cos(amid) * (r_petal_spring + 0.10), ry + math.sin(amid) * (r_petal_spring + 0.10), rz + 0.012)
        bm = bmesh.new()
        bm_add_swept_profile(bm, pts_petal, PROFILE_SLIM, 0.022, 0.056, plane_normal_three=(0, 0, 1))
        reg.add_piece("roseLead", "rose", "petalArch", org, bm)

    # 6. 12 Outer Scalloped Rosette Eyelets bridging petal tips to outer rim (dark lead tracery)
    for k in range(12):
        ang = (k / 12.0) * 2.0 * math.pi
        rad_eye = R * 0.855
        ex = rx + math.cos(ang) * rad_eye
        ey = ry + math.sin(ang) * rad_eye
        r_eye = R * 0.095
        eye_pts = []
        for i in range(10):
            ea = (i / 10.0) * 2.0 * math.pi
            eye_pts.append((ex + math.cos(ea) * r_eye, ey + math.sin(ea) * r_eye, rz + 0.012))
        bm = bmesh.new()
        bm_add_swept_profile(bm, eye_pts, PROFILE_SLIM, 0.017, 0.048, plane_normal_three=(0, 0, 1), closed=True)
        reg.add_piece("roseLead", "rose", "outerEyelet", (ex, ey, rz + 0.012), bm)

    # 7. Overarching Pointed Hood Arch framing the Rose Window (split left & right!)
    for side in (-1.0, 1.0):
        half = pointed_arch_half_pts(0.80, 3.24, 4.30, steps=12)
        pts = [(side * 0.80, 2.56), (side * 0.80, 2.90)]
        pts.extend([(side * x, y) for x, y in half])
        bm = bmesh.new()
        bm_add_swept_profile(
            bm, [(x, y, Z_FRONT + 0.01) for x, y in pts], PROFILE_ARCH_MAJOR, 0.068, 0.16, plane_normal_three=(0, 0, 1)
        )
        reg.add_piece("frame", "upper", "roseHoodArch", (side * 0.56, 3.45, Z_FRONT + 0.01), bm)

        # Delicate sub-rosette nestled cleanly inside the gable peak flanks (ZERO overlap!)
        bm = bmesh.new()
        bm_add_quatrefoil(bm, side * 0.23, 3.98, Z_FRONT + 0.022, 0.056, 0.013, 0.042)
        reg.add_piece("frame", "upper", "gableSubTracery", (side * 0.23, 3.98, Z_FRONT + 0.022), bm)

    # 8. Steep Crocketed Front Gable Frame (springs cleanly from inner nave pier capitals!)
    gable_base_y = 3.16
    gable_half_w = 1.04
    gable_peak_y = 4.72
    for side in (-1.0, 1.0):
        # Split each rake into 2 architectural stone segments (lower rake + upper rake!)
        p_bot = Vector((side * gable_half_w, gable_base_y, Z_FRONT + 0.025))
        p_mid = Vector((side * gable_half_w * 0.5, lerp(gable_base_y, gable_peak_y, 0.5), Z_FRONT + 0.025))
        p_top = Vector((0.0, gable_peak_y + 0.04, Z_FRONT + 0.025))

        for seg_i, (pa, pb) in enumerate(((p_bot, p_mid), (p_mid, p_top))):
            pm = (pa + pb) * 0.5
            bm = bmesh.new()
            bm_add_swept_profile(
                bm,
                [(pa.x, pa.y, pa.z), (pm.x, pm.y, pm.z), (pb.x, pb.y, pb.z)],
                PROFILE_GABLE,
                0.102,
                0.195,
                plane_normal_three=(0, 0, 1),
            )
            reg.add_piece("frame", "upper", f"gableRake{seg_i}", (pm.x, pm.y, pm.z), bm)

        # Inner stepped gable sub-moulding (slimmer so gable glass fills the triangle boldly!)
        p_bot2 = (side * 0.90, gable_base_y + 0.10, Z_FRONT + 0.02)
        p_top2 = (0.0, gable_peak_y - 0.08, Z_FRONT + 0.02)
        bm = bmesh.new()
        bm_add_swept_profile(bm, [p_bot2, p_top2], PROFILE_TRACERY, 0.030, 0.095, plane_normal_three=(0, 0, 1))
        reg.add_piece("frame", "upper", "gableInnerMold", (side * 0.45, 3.94, Z_FRONT + 0.02), bm)

    # 9. 12 Bold Sculpted Gothic Crockets projecting cleanly outward along BOTH gable rakes (6 per side!)
    dx_g = gable_half_w
    dy_g = gable_peak_y - gable_base_y
    hyp_g = math.hypot(dx_g, dy_g)
    for side in (-1.0, 1.0):
        # Outward-upward normal perpendicular to gable slope (strong iconic silhouette teeth!)
        out_n = (side * dy_g / hyp_g, dx_g / hyp_g, 0.0)
        up_t = (-side * dx_g / hyp_g, dy_g / hyp_g, 0.0)
        for k in range(6):
            f = (k + 0.62) / 6.35
            cx = side * lerp(gable_half_w, 0.0, f) + out_n[0] * 0.042
            cy = lerp(gable_base_y, gable_peak_y, f) + out_n[1] * 0.042
            sc = lerp(0.98, 0.76, f)
            bm = bmesh.new()
            bm_add_crocket(bm, (cx, cy, Z_FRONT + 0.025), out_n, up_t, scale=sc, style="gable")
            reg.add_piece("frame", "upper", "gableCrocket", (cx, cy, Z_FRONT + 0.025), bm)

    # 10. Upper Gable Peak Violet Stained-Glass Spandrel Panel + Delicate Pierced Quatrefoil!
    bm = bmesh.new()
    bm_add_quatrefoil(bm, 0.0, 4.28, Z_FRONT + 0.022, 0.115, 0.017, 0.046)
    reg.add_piece("frame", "upper", "gableTracery", (0.0, 4.28, Z_FRONT + 0.022), bm)

    # Full-spandrel contour-fitted stained-glass panel filling the entire gable peak cleanly above rose ring!
    bm = bmesh.new()
    r_cut = R + 0.052
    g_pts = []
    # Bottom arc hugs outer rose ring from 44..136 deg (x in [-0.52..+0.52]), strictly inside gable rakes!
    for i in range(13):
        ang = lerp(math.radians(44.0), math.radians(136.0), i / 12.0)
        g_pts.append((rx + math.cos(ang) * r_cut, ry + math.sin(ang) * r_cut))
    g_pts.append((-0.44, 3.92))
    g_pts.append((0.0, 4.62))
    g_pts.append((0.44, 3.92))

    ht = 0.012
    f_ring = [bm.verts.new(to_bl(x, y, Z_FRONT + 0.008 + ht)) for x, y in g_pts]
    b_ring = [bm.verts.new(to_bl(x, y, Z_FRONT + 0.008 - ht)) for x, y in g_pts]
    vf_c = bm.verts.new(to_bl(0.0, 4.18, Z_FRONT + 0.008 + ht + 0.003))
    vb_c = bm.verts.new(to_bl(0.0, 4.18, Z_FRONT + 0.008 - ht - 0.003))
    ng = len(g_pts)
    for j in range(ng):
        jn = (j + 1) % ng
        bm.faces.new((f_ring[j], f_ring[jn], vf_c))
        bm.faces.new((b_ring[jn], b_ring[j], vb_c))
        bm.faces.new((b_ring[j], b_ring[jn], f_ring[jn], f_ring[j]))
    reg.add_piece("glassL", "upper", "gableGlass", (0.0, 4.18, Z_FRONT + 0.008), bm)

    # 11. Ornate Gothic Fleur-de-Lis Finial Cross at Gable Apex (y = 4.70 .. 5.08 m!)
    bm = bmesh.new()
    bm_add_lathe_y(
        bm,
        0.0,
        Z_FRONT + 0.025,
        [(4.68, 0.068), (4.74, 0.044), (4.80, 0.056), (4.88, 0.032), (5.00, 0.026), (5.08, 0.008)],
        segs=8,
    )
    bm_add_beveled_box(bm, 0.0, 4.92, Z_FRONT + 0.025, 0.25, 0.056, 0.062, bev=0.014)
    for sx in (-1.0, 1.0):
        bm_add_beveled_box(bm, sx * 0.135, 4.92, Z_FRONT + 0.025, 0.054, 0.088, 0.070, bev=0.014)
    bm_add_beveled_box(bm, 0.0, 5.03, Z_FRONT + 0.025, 0.072, 0.072, 0.070, bev=0.015)
    reg.add_piece("frame", "upper", "apexCross", (0.0, 4.90, Z_FRONT + 0.025), bm)


# ---------------------------------------------------------------------------
# Section D: Outer Flying Buttress Towers & True Monotonic Gothic Flyers
# ---------------------------------------------------------------------------
def build_outer_buttresses_and_flyers(reg):
    for side in (-1.0, 1.0):
        glass_role = "glassL" if side < 0 else "glassR"
        ox = side * OUTER_X
        oz = OUTER_Z

        # 1. Stepped heavy Gothic plinth base (separate piece!)
        bm = bmesh.new()
        bm_add_beveled_box(bm, ox, 0.055, oz, 0.44, 0.11, 0.42, bev=0.022)
        bm_add_beveled_box(bm, ox, 0.145, oz, 0.39, 0.08, 0.37, bev=0.018)
        reg.add_piece("frame", "outerBase", "outerPlinth", (ox, 0.09, oz), bm)

        # 2. Lower Outer Buttress Pier shaft (y = 0.18 .. 1.36) framing WIDE bold stained-glass lancet!
        bm = bmesh.new()
        for sx in (-1.0, 1.0):
            for sz in (-1.0, 1.0):
                bm_add_beveled_box(bm, ox + sx * 0.146, 0.77, oz + sz * 0.124, 0.072, 1.18, 0.084, bev=0.012)
        bm_add_beveled_box(bm, ox, 0.77, oz - 0.055, 0.24, 1.16, 0.11, bev=0.012)
        lo_arch = pointed_arch_full_pts(0.134, 1.06, 1.34, base_y=0.18, steps=8)
        bm_add_swept_profile(
            bm, [(ox + x, y, oz + 0.148) for x, y in lo_arch], PROFILE_TRACERY, 0.028, 0.062, plane_normal_three=(0, 0, 1)
        )
        bm_add_cusped_trefoil_head(bm, ox, 1.06, 1.34, oz + 0.148, 0.122, 0.014, 0.040)
        reg.add_piece("frame", "outerBase", "outerPierLo", (ox, 0.76, oz), bm)

        # Lower outer stained-glass lancet panel (front + inner side — wider for bold color read!)
        bm = bmesh.new()
        bm_add_lancet_glass_pane(bm, ox, 0.19, 1.06, 1.32, oz + 0.144, 0.130, thickness=0.024)
        reg.add_piece(glass_role, "outerBase", "outerGlassLo", (ox, 0.75, oz + 0.144), bm)

        bm = bmesh.new()
        bm_add_lancet_glass_pane(
            bm, ox - side * 0.146, 0.19, 1.04, 1.28, oz, 0.104, thickness=0.020, yaw=math.pi * 0.5
        )
        reg.add_piece(glass_role, "outerBase", "outerSideGlassLo", (ox - side * 0.146, 0.74, oz), bm)

        # Flared molded capital cornice collar at y = 1.38
        bm = bmesh.new()
        bm_add_molded_cornice(bm, ox, 1.38, oz, 0.39, 0.37, h=0.14)
        reg.add_piece("frame", "outerBase", "outerCornice", (ox, 1.38, oz), bm)

        # 3. Upper Outer Buttress Tabernacle Stage (y = 1.44 .. 2.38 — wider stained glass!)
        bm = bmesh.new()
        for sx in (-1.0, 1.0):
            for sz in (-1.0, 1.0):
                bm_add_beveled_box(bm, ox + sx * 0.120, 1.91, oz + sz * 0.104, 0.058, 0.92, 0.068, bev=0.011)
        bm_add_beveled_box(bm, ox, 1.91, oz - 0.04, 0.19, 0.88, 0.085, bev=0.012)
        hi_arch = pointed_arch_full_pts(0.116, 2.06, 2.38, base_y=1.44, steps=8)
        bm_add_swept_profile(
            bm, [(ox + x, y, oz + 0.128) for x, y in hi_arch], PROFILE_TRACERY, 0.026, 0.056, plane_normal_three=(0, 0, 1)
        )
        bm_add_cusped_trefoil_head(bm, ox, 2.06, 2.38, oz + 0.128, 0.106, 0.014, 0.038)
        # Sharp triangular gablet hood framing the upper window front
        bm_add_swept_profile(
            bm,
            [(ox - 0.160, 2.18, oz + 0.146), (ox, 2.54, oz + 0.146), (ox + 0.160, 2.18, oz + 0.146)],
            PROFILE_TRACERY,
            0.034,
            0.058,
            plane_normal_three=(0, 0, 1),
        )
        reg.add_piece("frame", "outerTop", "outerPierHi", (ox, 1.92, oz), bm)

        # Upper outer stained-glass lancet!
        bm = bmesh.new()
        bm_add_lancet_glass_pane(bm, ox, 1.46, 2.06, 2.36, oz + 0.124, 0.112, thickness=0.022)
        reg.add_piece(glass_role, "outerTop", "outerGlassHi", (ox, 1.92, oz + 0.124), bm)

        # 4. Tall Slender Crocketed Outer Pinnacle Spire (y = 2.36 .. 3.68!)
        build_crocketed_pinnacle(
            reg,
            group="outerTop",
            tag="outerPinnacle",
            cx=ox,
            cz=oz,
            y_base=2.36,
            tabernacle_h=0.14,
            spire_h=1.08,
            base_r=0.152,
            n_crocket_tiers=5,
            has_glass=False,
        )

        # 5. SLEEK MONOTONIC GOTHIC QUADRANT FLYING BUTTRESSES (delicate crystal ribs matching f16!)
        build_flying_buttress_quadrant(
            reg,
            group="outerBase",
            tag="flyerLo",
            p0=(side * (OUTER_X - 0.11), 1.36, oz + 0.02),
            p1=(side * (NAVE_X + 0.02), 2.42, Z_FRONT - 0.08),
            power=0.58,
            rib_h=0.108,
            rib_w=0.118,
        )

        build_flying_buttress_quadrant(
            reg,
            group="outerTop",
            tag="flyerHi",
            p0=(side * (OUTER_X - 0.09), 2.04, oz + 0.02),
            p1=(side * (NAVE_X + 0.02), 3.08, Z_FRONT - 0.08),
            power=0.60,
            rib_h=0.098,
            rib_w=0.110,
        )


def build_flying_buttress_quadrant(reg, group, tag, p0, p1, power, rib_h, rib_w):
    """
    Build a true monotonic Gothic quadrant flying buttress arch in 3 discrete
    voussoir segments so the arch sweeps gracefully upward into the nave pier
    with zero sagging hump and fractures authentically!
    """
    v0 = Vector(p0)
    v1 = Vector(p1)
    horiz = Vector((v1.x - v0.x, 0.0, v1.z - v0.z))
    h_dir = horiz.normalized()
    pnorm = Vector((-h_dir.z, 0.0, h_dir.x)).normalized()
    if pnorm.cross((v1 - v0).normalized()).y < 0:
        pnorm = -pnorm

    # Smooth concave quadrant arc: starts rising briskly off outer pier, lands gracefully into nave!
    def sample_curve(t):
        # Blend circle-quadrant curvature sin(t * pi/2) with power shaping -> strictly monotonic!
        u_y = (math.sin(t * math.pi * 0.5) ** 0.85) * 0.65 + (t ** power) * 0.35
        return Vector((lerp(v0.x, v1.x, t), lerp(v0.y, v1.y, u_y), lerp(v0.z, v1.z, t)))

    n_sub = 6
    spans = ((0.0, 0.34), (0.34, 0.67), (0.67, 1.0))
    for seg_i, (t0, t1) in enumerate(spans):
        pts = [sample_curve(lerp(t0, t1, j / n_sub)) for j in range(n_sub + 1)]
        mid = pts[len(pts) // 2]
        bm = bmesh.new()
        bm_add_swept_profile(
            bm,
            [(p.x, p.y, p.z) for p in pts],
            PROFILE_FLYER,
            rib_h,
            rib_w,
            plane_normal_three=(pnorm.x, pnorm.y, pnorm.z),
        )
        reg.add_piece("frame", group, f"{tag}Seg{seg_i}", (mid.x, mid.y, mid.z), bm)


# ---------------------------------------------------------------------------
# Section E: Rear & Side 3D Sanctuary Bay (depth around the centre dummy!)
# ---------------------------------------------------------------------------
def build_rear_and_side_sanctuary(reg):
    for side in (-1.0, 1.0):
        # 1. Rear Pointed Portal Arch (split left & right)
        half = pointed_arch_half_pts(0.66, 1.30, 2.24, steps=10)
        pts = [(side * 0.66, 0.02), (side * 0.66, 0.66)] + [(side * x, y) for x, y in half]
        bm = bmesh.new()
        bm_add_swept_profile(
            bm, [(x, y, Z_BACK) for x, y in pts], PROFILE_ARCH_MAJOR, 0.095, 0.18, plane_normal_three=(0, 0, 1)
        )
        reg.add_piece("frame", "lower", "rearPortalArch", (side * 0.44, 1.22, Z_BACK), bm)

        # Rear compound pier (tucked neatly behind front nave pier so front skyline stays crisp!)
        px = side * 1.10
        bm = bmesh.new()
        bm_add_clustered_pier(bm, px, 0.0, 1.58, Z_BACK, 0.19, 0.21, colonnette_r=0.028, has_mid_band=True)
        reg.add_piece("frame", "lower", "rearPierLo", (px, 0.79, Z_BACK), bm)

        bm = bmesh.new()
        bm_add_clustered_pier(bm, px, 1.58, 2.86, Z_BACK, 0.17, 0.19, colonnette_r=0.026, has_mid_band=False)
        bm_add_molded_cornice(bm, px, 2.88, Z_BACK, 0.22, 0.22, h=0.11)
        reg.add_piece("frame", "upper", "rearPierHi", (px, 2.24, Z_BACK), bm)

        # Shorter rear pinnacle (reaches ~3.70 so it adds 3D depth without cluttering main spire skyline!)
        build_crocketed_pinnacle(
            reg,
            group="upper",
            tag="rearPinnacle",
            cx=px,
            cz=Z_BACK,
            y_base=2.94,
            tabernacle_h=0.16,
            spire_h=0.52,
            base_r=0.112,
            n_crocket_tiers=2,
            has_glass=False,
        )

        # Rear flanking stained-glass lancets (adds glowing 3D sanctuary depth seen through front facade!)
        rx_l = side * 0.87
        bm = bmesh.new()
        r_arch = pointed_arch_full_pts(0.155, 2.05, 2.52, base_y=0.10, steps=8)
        bm_add_swept_profile(
            bm, [(rx_l + x, y, Z_BACK) for x, y in r_arch], PROFILE_TRACERY, 0.038, 0.12, plane_normal_three=(0, 0, 1)
        )
        bm_add_cylinder_y(bm, rx_l, 0.12, 2.10, Z_BACK, 0.014, 0.014, segs=6)
        reg.add_piece("frame", "lower", "rearLancetFrame", (rx_l, 1.30, Z_BACK), bm)

        bm = bmesh.new()
        bm_add_lancet_glass_pane(bm, rx_l, 0.12, 2.05, 2.50, Z_BACK + 0.01, 0.142, thickness=0.018)
        reg.add_piece("glassC", "lower", "rearLancetGlass", (rx_l, 1.30, Z_BACK + 0.01), bm)

        # 2. Side Pointed Sanctuary Arch spanning Z_BACK -> Z_FRONT
        side_arch = pointed_arch_full_pts(0.68, 1.34, 2.38, base_y=0.04, steps=10)
        bm = bmesh.new()
        bm_add_swept_profile(
            bm, [(px, y, x) for x, y in side_arch], PROFILE_ARCH_MAJOR, 0.088, 0.15, plane_normal_three=(1, 0, 0)
        )
        reg.add_piece("frame", "lower", "sideArch", (px, 1.28, 0.0), bm)

        # Side clerestory lancet + mullion + quatrefoil + glass
        bm = bmesh.new()
        cl_arch = pointed_arch_full_pts(0.56, 2.08, 2.82, base_y=1.42, steps=8)
        bm_add_swept_profile(
            bm, [(px, y, x) for x, y in cl_arch], PROFILE_TRACERY, 0.048, 0.11, plane_normal_three=(1, 0, 0)
        )
        bm_add_cylinder_y(bm, px, 1.44, 2.34, 0.0, 0.020, 0.020, segs=6)
        bm_add_quatrefoil(bm, px, 2.45, 0.0, 0.140, 0.022, 0.070, yaw=math.pi * 0.5)
        reg.add_piece("frame", "upper", "sideClerestoryFrame", (px, 2.12, 0.0), bm)

        bm = bmesh.new()
        bm_add_lancet_glass_pane(bm, px, 1.44, 2.08, 2.78, 0.0, 0.54, thickness=0.018, yaw=math.pi * 0.5)
        reg.add_piece("glassC", "upper", "sideClerestoryGlass", (px, 2.10, 0.0), bm)

        # 3. Vaulted Gothic Cross-Ribs Overhead inside Sanctuary
        rib_pts = []
        p_start = Vector((side * 1.00, 2.26, Z_FRONT - 0.06))
        p_end = Vector((-side * 1.00, 2.26, Z_BACK + 0.06))
        for i in range(9):
            t = i / 8.0
            p = p_start.lerp(p_end, t) + Vector((0.0, math.sin(t * math.pi) * 0.84, 0.0))
            rib_pts.append((p.x, p.y, p.z))
        d_dir = p_end - p_start
        pnorm_v = Vector((-d_dir.z, 0.0, d_dir.x)).normalized()
        bm = bmesh.new()
        bm_add_swept_profile(
            bm, rib_pts, PROFILE_SLIM, 0.056, 0.084, plane_normal_three=(pnorm_v.x, pnorm_v.y, pnorm_v.z)
        )
        reg.add_piece("frame", "upper", "vaultDiagRib", (0.0, 2.82, 0.0), bm)

        # Rear gable rake
        bm = bmesh.new()
        bm_add_swept_profile(
            bm, [(side * 1.08, 2.88, Z_BACK), (0.0, 3.74, Z_BACK)], PROFILE_TRACERY, 0.062, 0.13, plane_normal_three=(0, 0, 1)
        )
        reg.add_piece("frame", "upper", "rearGableRake", (side * 0.54, 3.32, Z_BACK), bm)

    # Central roof ridge beam
    bm = bmesh.new()
    bm_add_swept_profile(
        bm,
        [(0.0, 4.56, Z_FRONT - 0.02), (0.0, 4.16, 0.0), (0.0, 3.72, Z_BACK + 0.02)],
        PROFILE_SLIM,
        0.060,
        0.090,
        plane_normal_three=(1, 0, 0),
    )
    reg.add_piece("frame", "upper", "roofRidge", (0.0, 4.16, 0.0), bm)


# ---------------------------------------------------------------------------
# Geometric Ambient Occlusion & Cavity Baker (baked into UVMap for GLSL!)
# ---------------------------------------------------------------------------
def bake_frame_ao_uvs(reg):
    """
    Ray-cast 2-scale ambient occlusion + local moulding cavity across the entire
    assembled cathedral using Blender's C BVHTree, baking:
      uv.x = combined AO/cavity [0.06 .. 1.0] (dark crevices/soffits/recesses, bright outer bevels)
      uv.y = proud ridge exposure [0.0 .. 1.0]
    Preserves the exact planar [0..1] UVMap on the `rose` stained-glass disc.
    """
    world_verts = []
    world_tris = []
    for obj, role, _ in reg.objects:
        if role not in ("frame", "roseLead"):
            continue
        mesh = obj.data
        mesh.calc_loop_triangles()
        loc = obj.location
        v_off = len(world_verts)
        for v in mesh.vertices:
            world_verts.append(v.co + loc)
        for lt in mesh.loop_triangles:
            vi = lt.vertices
            world_tris.append((v_off + vi[0], v_off + vi[1], v_off + vi[2]))

    bvh = BVHTree.FromPolygons(world_verts, world_tris, all_triangles=True)

    # 14 deterministic Fibonacci hemisphere directions (local +Z = surface normal)
    n_rays = 14
    golden = math.pi * (3.0 - math.sqrt(5.0))
    hemi_dirs = []
    for i in range(n_rays):
        z = 0.14 + (i + 0.5) / n_rays * 0.84
        r_xy = math.sqrt(max(0.0, 1.0 - z * z))
        th = i * golden
        hemi_dirs.append((math.cos(th) * r_xy, math.sin(th) * r_xy, z))

    eps = 0.005
    max_dist = 0.62

    for obj, role, _ in reg.objects:
        if role == "rose":
            continue
        mesh = obj.data
        uv_layer = mesh.uv_layers.active
        if uv_layer is None:
            uv_layer = mesh.uv_layers.new(name="UVMap")
        uv_data = uv_layer.data
        loc = obj.location

        for poly in mesh.polygons:
            n = poly.normal
            if n.length < 1e-6:
                n = Vector((0.0, -1.0, 0.0))
            else:
                n = n.normalized()

            # Build orthonormal tangent frame around face normal
            ref = Vector((0.0, 0.0, 1.0)) if abs(n.z) < 0.9 else Vector((1.0, 0.0, 0.0))
            t1 = n.cross(ref).normalized()
            t2 = n.cross(t1).normalized()

            origin = poly.center + loc + n * eps
            occ_short = 0.0
            occ_med = 0.0
            for dx, dy, dz in hemi_dirs:
                ray_dir = t1 * dx + t2 * dy + n * dz
                hit_loc, _hit_n, _hit_idx, hit_dist = bvh.ray_cast(origin, ray_dir, max_dist)
                if hit_loc is not None:
                    if hit_dist < 0.18:
                        occ_short += 1.0 - (hit_dist / 0.18) * 0.45
                    occ_med += 1.0 - (hit_dist / max_dist) * 0.70

            occ_short /= n_rays
            occ_med /= n_rays
            # Combine tight moulding crevices (short) + broad architectural pockets (med)
            ao = clamp(1.0 - (occ_short * 0.68 + occ_med * 0.52), 0.06, 1.0)
            # Slight extra cavity darkening on downward-facing undersides (Blender -Z is Three -Y!)
            down_cavity = clamp(-n.z, 0.0, 1.0) * 0.24
            ao = clamp(ao * (1.0 - down_cavity), 0.05, 1.0)

            # Ridge/front exposure cue (Blender -Y is Three +Z forward, +Z is Three +Y up)
            front_facing = clamp(-n.y * 0.5 + 0.5, 0.0, 1.0)
            ridge = clamp(ao * (0.55 + 0.45 * front_facing), 0.0, 1.0)

            for loop_idx in poly.loop_indices:
                uv_data[loop_idx].uv = (ao, ridge)

    print(f"[cathedral] baked BVH AO/cavity UVs across {len(world_tris)} frame tris")


# ---------------------------------------------------------------------------
# Export GLB & Metrics Reporting
# ---------------------------------------------------------------------------
def export_cathedral_glb(reg):
    os.makedirs(os.path.dirname(GLB_OUT), exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")

    total_tris = 0
    role_counts = {}
    group_counts = {}
    for obj, role, group in reg.objects:
        obj.select_set(True)
        role_counts[role] = role_counts.get(role, 0) + 1
        group_counts[group] = group_counts.get(group, 0) + 1
        obj.data.calc_loop_triangles()
        total_tris += len(obj.data.loop_triangles)

    if reg.objects:
        bpy.context.view_layer.objects.active = reg.objects[0][0]

    bpy.ops.export_scene.gltf(
        filepath=GLB_OUT,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="NONE",
        export_animations=False,
    )
    size_kb = os.path.getsize(GLB_OUT) / 1024.0
    print(f"[cathedral] exported GLB -> {GLB_OUT} ({size_kb:.1f} KB)")
    print(f"[cathedral] pieces={len(reg.objects)}, triangles={total_tris}")
    print(f"[cathedral] by role:  {role_counts}")
    print(f"[cathedral] by group: {group_counts}")
    return len(reg.objects), total_tris


# ---------------------------------------------------------------------------
# Preview Render (front view, slightly above — uncropped full 5 m showcase!)
# ---------------------------------------------------------------------------
def make_preview_materials():
    mats = {}

    def make_mat(name, base_col, rough=0.28, metallic=0.15, emit_col=None, emit_str=0.0, alpha=1.0):
        m = bpy.data.materials.new(name=name)
        m.use_backface_culling = False
        nt = m.node_tree
        bsdf = nt.nodes.get("Principled BSDF")
        bsdf.inputs["Base Color"].default_value = (*base_col, 1.0)
        bsdf.inputs["Roughness"].default_value = rough
        bsdf.inputs["Metallic"].default_value = metallic
        if emit_col is not None and emit_str > 0.0:
            bsdf.inputs["Emission Color"].default_value = (*emit_col, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emit_str
        if alpha < 0.99:
            bsdf.inputs["Alpha"].default_value = alpha
        return m

    mats["frame"] = make_mat(
        "PrevFrame", (0.76, 0.85, 0.96), rough=0.22, metallic=0.28, emit_col=(0.45, 0.62, 0.88), emit_str=0.20
    )
    mats["roseLead"] = make_mat(
        "PrevRoseLead", (0.08, 0.11, 0.20), rough=0.36, metallic=0.35, emit_col=(0.05, 0.07, 0.14), emit_str=0.05
    )
    mats["glassL"] = make_mat(
        "PrevGlassL", (0.68, 0.16, 0.98), rough=0.14, metallic=0.10, emit_col=(0.76, 0.22, 1.0), emit_str=1.40, alpha=0.84
    )
    mats["glassR"] = make_mat(
        "PrevGlassR", (0.08, 0.88, 0.72), rough=0.14, metallic=0.10, emit_col=(0.12, 0.92, 0.78), emit_str=1.40, alpha=0.84
    )
    mats["glassC"] = make_mat(
        "PrevGlassC", (0.38, 0.66, 1.00), rough=0.16, metallic=0.08, emit_col=(0.48, 0.64, 1.0), emit_str=0.95, alpha=0.58
    )
    mats["rose"] = make_mat(
        "PrevRose", (0.94, 0.68, 0.96), rough=0.18, metallic=0.05, emit_col=(0.98, 0.74, 0.98), emit_str=1.20, alpha=0.88
    )
    return mats


def add_scale_dummy_and_floor():
    bm = bmesh.new()
    bmesh.ops.create_circle(bm, cap_ends=True, radius=12.0, segments=48)
    m_fl = bpy.data.meshes.new("PrevFloorMesh")
    bm.to_mesh(m_fl)
    bm.free()
    o_fl = bpy.data.objects.new("PrevFloor", m_fl)
    bpy.context.collection.objects.link(o_fl)
    mat_fl = bpy.data.materials.new("PrevFloorMat")
    bsdf = mat_fl.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (0.015, 0.022, 0.045, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.25
    o_fl.data.materials.append(mat_fl)

    bm = bmesh.new()
    bm_add_cylinder_y(bm, 0.0, 0.0, 0.05, 0.0, 0.34, 0.32, segs=24)
    bm_add_cylinder_y(bm, 0.0, 0.05, 0.78, 0.0, 0.03, 0.03, segs=12)
    bm_add_lathe_y(
        bm,
        0.0,
        0.0,
        [
            (0.76, 0.14),
            (0.92, 0.18),
            (1.12, 0.15),
            (1.36, 0.22),
            (1.44, 0.08),
            (1.50, 0.07),
            (1.62, 0.12),
            (1.74, 0.09),
            (1.78, 0.02),
        ],
        segs=16,
    )
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    m_d = bpy.data.meshes.new("PrevDummyMesh")
    bm.to_mesh(m_d)
    bm.free()
    o_d = bpy.data.objects.new("PrevDummy", m_d)
    bpy.context.collection.objects.link(o_d)
    mat_d = bpy.data.materials.new("PrevDummyMat")
    bsdf_d = mat_d.node_tree.nodes.get("Principled BSDF")
    bsdf_d.inputs["Base Color"].default_value = (0.06, 0.07, 0.09, 1.0)
    bsdf_d.inputs["Roughness"].default_value = 0.78
    o_d.data.materials.append(mat_d)


def add_light(name, kind, loc_three, energy, color, size=3.0, target_three=(0, 2.2, 0)):
    ld = bpy.data.lights.new(name=name, type=kind)
    ld.energy = energy
    ld.color = color
    if kind == "AREA":
        ld.size = size
    lo = bpy.data.objects.new(name=name, object_data=ld)
    lo.location = to_bl(*loc_three)
    direction = to_bl(*target_three) - lo.location
    lo.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(lo)
    return lo


def render_preview(reg):
    os.makedirs(PREVIEW_DIR, exist_ok=True)
    mats = make_preview_materials()
    for obj, role, _ in reg.objects:
        obj.data.materials.clear()
        obj.data.materials.append(mats.get(role, mats["frame"]))

    add_scale_dummy_and_floor()

    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.image_settings.file_format = "PNG"
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = "AgX"

    world = bpy.data.worlds.new("CathedralPreviewWorld")
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.010, 0.016, 0.036, 1.0)
        bg.inputs["Strength"].default_value = 0.42
    scene.world = world

    add_light("KeyLight", "AREA", (4.0, 6.4, 5.6), 1500, (0.86, 0.94, 1.0), size=3.2, target_three=(0, 2.5, 0.5))
    add_light("FillLeft", "AREA", (-4.8, 3.6, 4.2), 680, (0.64, 0.80, 1.0), size=3.5, target_three=(0, 2.2, 0.4))
    add_light("RimBack", "AREA", (0.0, 5.2, -4.8), 1150, (0.76, 0.88, 1.0), size=4.0, target_three=(0, 2.8, 0.0))
    add_light("GoldFloorBounce", "AREA", (0.0, 0.4, 1.6), 440, (1.0, 0.80, 0.42), size=2.4, target_three=(0, 2.2, 0.6))

    # Front view slightly above, framing full 5.1 m cathedral from plinths to apex cross!
    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 42.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    cam_obj.location = to_bl(0.0, 5.15, 11.40)
    direction = to_bl(0.0, 2.52, 0.25) - cam_obj.location
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    scene.render.filepath = PREVIEW_OUT
    bpy.ops.render.render(write_still=True)
    print(f"[cathedral] rendered preview -> {PREVIEW_OUT}")


def main():
    args = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    skip_preview = "--no-preview" in args

    bpy.ops.wm.read_factory_settings(use_empty=True)
    reg = PieceRegistry()

    build_portal_and_triforium(reg)
    build_front_nave_and_pinnacles(reg)
    build_rose_window_and_gable(reg)
    build_outer_buttresses_and_flyers(reg)
    build_rear_and_side_sanctuary(reg)

    bake_frame_ao_uvs(reg)
    export_cathedral_glb(reg)
    if not skip_preview:
        render_preview(reg)


if __name__ == "__main__":
    main()
