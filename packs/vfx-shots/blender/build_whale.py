"""
Headless Blender 5.1 procedural sculpture builder for the Aurora Leviathan Humpback Whale.

Run headless:
  "C:\\Program Files\\Blender Foundation\\Blender 5.1\\blender.exe" -b --factory-startup -P blender/build_whale.py

Coordinate convention:
  In Blender (Z-up, exported with glTF export_yup=True):
    - X_b : +X = whale's left flank (faces camera during right-to-left breach) -> glTF +X
    - Y_b :  0.0 at snout tip -> +7.0 at tail fluke tips                      -> glTF -Z (0 -> -7.0)
    - Z_b : +Z = dorsal back, -Z = ventral throat/belly                       -> glTF +Y

Outputs:
  - public/models/aurora/whale.glb   (smooth normals, ~8-12k triangles, UV + COLOR_0 WhaleData)
  - blender/previews/whale.png       (hero side 3/4 EEVEE preview)
  - blender/previews/whale_views.png (ventral-jaw 3/4 diagnostic view)
  - blender/previews/whale_top.png   (full top-3/4 dorsal & tail fluke diagnostic view)
"""

import math
import os
import bpy
import bmesh
from mathutils import Vector


# ---------------------------------------------------------------------------
# Constants & Paths
# ---------------------------------------------------------------------------
WHALE_LENGTH = 7.0
TARGET_TRIS = 10600
PLEAT_FULL_CYCLES = 36.0  # ~16 crisp parallel pleats across the ventral belly arc

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, ".."))
GLB_OUT = os.path.join(REPO_ROOT, "public", "models", "aurora", "whale.glb")
PREVIEW_DIR = os.path.join(REPO_ROOT, "blender", "previews")
PREVIEW_HERO = os.path.join(PREVIEW_DIR, "whale.png")
PREVIEW_ALT = os.path.join(PREVIEW_DIR, "whale_views.png")
PREVIEW_TOP = os.path.join(PREVIEW_DIR, "whale_top.png")


# ---------------------------------------------------------------------------
# Math Utilities
# ---------------------------------------------------------------------------
def clamp(x, lo, hi):
    return lo if x < lo else (hi if x > hi else x)


def lerp(a, b, t):
    return a + (b - a) * t


def smoothstep(e0, e1, x):
    t = clamp((x - e0) / (e1 - e0 if abs(e1 - e0) > 1e-8 else 1e-8), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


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


def angle_diff(a, b):
    return (a - b + math.pi) % (2.0 * math.pi) - math.pi


# ---------------------------------------------------------------------------
# Anatomical Profiles (Humpback Whale, L = 7.0 m) — Iteration 3 Sleek Humpback
# ---------------------------------------------------------------------------
# Half-width (X_b): graceful horseshoe rostrum, broad muscular chest, sleek caudal peduncle
WIDTH_PROFILE = [
    (0.000, 0.030),
    (0.005, 0.165),
    (0.015, 0.295),
    (0.036, 0.440),
    (0.075, 0.595),
    (0.135, 0.745),
    (0.215, 0.875),
    (0.300, 0.945),
    (0.385, 0.925),
    (0.480, 0.785),
    (0.575, 0.575),
    (0.665, 0.375),
    (0.755, 0.225),
    (0.840, 0.140),
    (0.885, 0.102),
    (0.902, 0.045),
    (0.910, 0.012),
]

# Dorsal height (+Z_b): sleek low tapered rostrum -> blowhole crest -> powerful arched back -> dorsal hump
DORSAL_PROFILE = [
    (0.000, 0.018),
    (0.005, 0.078),
    (0.015, 0.125),
    (0.040, 0.175),
    (0.095, 0.235),
    (0.165, 0.315),
    (0.220, 0.425),  # blowhole splashguard step
    (0.295, 0.600),  # rises smoothly into broad shoulders
    (0.390, 0.705),
    (0.485, 0.690),
    (0.565, 0.595),
    (0.625, 0.515),
    (0.700, 0.375),
    (0.790, 0.255),
    (0.860, 0.160),
    (0.896, 0.082),
    (0.910, 0.012),
]

# Ventral depth (-Z_b): sleek tapered rounded chin -> deep graceful pleated throat pouch -> tapered belly
VENTRAL_PROFILE = [
    (0.000, 0.020),
    (0.005, 0.100),
    (0.015, 0.175),
    (0.040, 0.285),
    (0.085, 0.425),
    (0.155, 0.585),
    (0.235, 0.725),
    (0.325, 0.785),  # deepest pleated chest/throat pouch
    (0.420, 0.700),
    (0.515, 0.510),
    (0.605, 0.355),
    (0.700, 0.240),
    (0.790, 0.168),
    (0.860, 0.110),
    (0.896, 0.062),
    (0.910, 0.012),
]


def spine_z(s):
    """Natural humpback spine camber (+Z_b dorsal up)."""
    snout_lift = (1.0 - smoothstep(0.0, 0.18, s)) * 0.032
    back_arch = math.sin(clamp(s / 0.90, 0.0, 1.0) * math.pi) * 0.078
    tail_dip = -smoothstep(0.76, 0.92, s) * 0.035
    return snout_lift + back_arch + tail_dip


def mouthline_theta(s):
    """
    Graceful humpback S-curved mouthline angle theta in [0, pi]:
      - Starts around 0.42*pi near the sleek snout tip
      - Curves smoothly downward along the cheek and dips cleanly BELOW the eye boss (s=0.215..0.255)!
    """
    t = clamp(s / 0.255, 0.0, 1.0)
    return 0.42 * math.pi + 0.175 * smoothstep(0.025, 0.248, s) - 0.020 * math.sin(t * math.pi * 1.3)


def body_point(s, theta):
    """Evaluate smooth streamlined body surface position (x, y, z) in Blender coords."""
    y = s * WHALE_LENGTH
    w = eval_profile(WIDTH_PROFILE, s)
    h_top = eval_profile(DORSAL_PROFILE, s)
    h_bot = eval_profile(VENTRAL_PROFILE, s)
    cz = spine_z(s)

    sin_t = math.sin(theta)
    cos_t = math.cos(theta)
    abs_sin = abs(sin_t)

    tip_smooth = smoothstep(0.003, 0.028, s)
    head_mask = (1.0 - smoothstep(0.18, 0.30, s)) * tip_smooth
    throat_mask = smoothstep(0.015, 0.060, s) * (1.0 - smoothstep(0.42, 0.58, s))
    peduncle_mask = smoothstep(0.62, 0.85, s)

    if cos_t >= 0.0:
        # Sleek gently-domed upper rostrum (narrower than lower jaw, softly flat top deck)
        flat_head = head_mask * 0.24
        rz = math.pow(max(1e-6, cos_t), 0.94 + flat_head)
        rostrum_narrow = 1.0 - head_mask * 0.21 * smoothstep(0.06, 0.68, cos_t)
        keel_pinch = 1.0 - peduncle_mask * 0.38 * math.pow(cos_t, 1.25)
        rx = sin_t * rostrum_narrow * keel_pinch
        z = rz * h_top + cz
    else:
        neg_cos = -cos_t
        # Smoothly rounded boat-hull lower jaw & pleated belly (NO boxy square sides!)
        full_jaw = head_mask * 0.08 + throat_mask * 0.08
        rz = -math.pow(max(1e-6, neg_cos), 0.92 - full_jaw)
        # Gentle organic lower-jaw cheek fullness right beneath mouthline
        jaw_flare = 1.0 + head_mask * 0.065 * math.sin(clamp(neg_cos, 0.0, 1.0) * math.pi)
        keel_pinch = 1.0 - peduncle_mask * 0.34 * math.pow(neg_cos, 1.25)
        rx = sin_t * jaw_flare * keel_pinch
        z = rz * h_bot + cz

    x = rx * w

    # Gentle forward-rounded humpback chin curve at front tip (zero pinch!)
    chin_y_env = smoothstep(0.002, 0.016, s) * (1.0 - smoothstep(0.022, 0.060, s))
    chin_ang = smoothstep(-0.12, -0.75, cos_t)
    y -= chin_y_env * chin_ang * 0.036

    # Dorsal median rostrum ridge (flat-decked humpback rostrum center ridge)
    if s < 0.23 and cos_t > 0.55:
        ridge = math.exp(-((abs_sin / 0.22) ** 2)) * smoothstep(0.015, 0.045, s) * (1.0 - smoothstep(0.16, 0.23, s))
        z += ridge * 0.030

    # Fleshy humpback dorsal hump/step right ahead of the small curved dorsal fin (s = 0.53..0.66)
    hump_ds = (s - 0.608) / 0.072
    if cos_t > 0.22 and abs(hump_ds) < 2.6:
        hump = math.exp(-(hump_ds ** 2)) * smoothstep(0.22, 0.90, cos_t)
        step_bias = 1.0 + 0.16 * smoothstep(0.55, 0.62, s)
        z += hump * step_bias * 0.105

    return Vector((x, y, z))


# ---------------------------------------------------------------------------
# Ring Distribution for Clean Quads + Exact Fin Root Patches
# ---------------------------------------------------------------------------
def build_s_rings():
    """
    Build monotonic list of normalized spine positions s in [0.0, 0.922].
    Body ends right at the tail fluke median V-notch (no tail spike sticking out!).
    """
    segments = [
        # (s_start, s_end, count)
        (0.000, 0.015, 3),   # smooth rounded snout tip
        (0.015, 0.050, 4),   # front chin & rostrum
        (0.050, 0.155, 11),  # mid rostrum & tubercles
        (0.155, 0.265, 11),  # eye boss, blowhole, forehead step
        (0.265, 0.360, 8),   # PECTORAL FIN ROOT PATCH (8 rings)
        (0.360, 0.585, 14),  # mid torso & dorsal hump approach
        (0.585, 0.670, 7),   # DORSAL FIN ROOT PATCH (7 rings)
        (0.670, 0.840, 13),  # muscular caudal peduncle
        (0.840, 0.902, 7),   # TAIL FLUKE ROOT PATCH (7 rings)
        (0.902, 0.910, 2),   # crisp median V-notch center (zero tail spike!)
    ]
    s_list = [0.0]
    ranges = {}
    cur = 0
    for idx, (a, b, n) in enumerate(segments):
        start_i = cur
        for k in range(1, n + 1):
            t = k / n
            s_list.append(lerp(a, b, t))
        cur += n
        if idx == 4:
            ranges["pec"] = (start_i, cur)
        elif idx == 6:
            ranges["dorsal"] = (start_i, cur)
        elif idx == 8:
            ranges["fluke"] = (start_i, cur)
    return s_list, ranges["pec"], ranges["dorsal"], ranges["fluke"]


# ---------------------------------------------------------------------------
# Seamless Patch Extrusion Helper (All-Quad, Watertight, Zero Twist)
# ---------------------------------------------------------------------------
def ordered_patch_boundary(grid, i0, i1, j0, j1, segs, outward_sign=1):
    di = i1 - i0
    dj = j1 - j0
    pts_ij = []
    for i in range(i0, i1):
        pts_ij.append((i, j0))
    for j in range(j0, j1):
        pts_ij.append((i1, j))
    for i in range(i1, i0, -1):
        pts_ij.append((i, j1))
    for j in range(j1, j0, -1):
        pts_ij.append((i0, j))

    ci = 0.5 * (i0 + i1)
    cj = 0.5 * (j0 + j1)
    hi = max(1e-6, 0.5 * di)
    hj = max(1e-6, 0.5 * dj)

    loop = []
    for (i, j) in pts_ij:
        v = grid[i][j % segs]
        u_lead = (ci - i) / hi
        v_up = (cj - j) / hj
        phi = math.atan2(v_up, u_lead)
        if phi < 0.0:
            phi += 2.0 * math.pi
        loop.append((v, phi))

    if outward_sign < 0:
        loop.reverse()
    return loop


def delete_patch_interior(bm, grid, i0, i1, j0, j1, segs):
    patch_verts = set()
    interior_verts = set()
    for i in range(i0, i1 + 1):
        for j in range(j0, j1 + 1):
            v = grid[i][j % segs]
            patch_verts.add(v)
            if i0 < i < i1 and j0 < j < j1:
                interior_verts.add(v)

    faces_to_del = [f for f in bm.faces if all(v in patch_verts for v in f.verts)]
    bmesh.ops.delete(bm, geom=faces_to_del, context="FACES_ONLY")
    if interior_verts:
        bmesh.ops.delete(bm, geom=list(interior_verts), context="VERTS")


def cap_ring_with_quads(bm, ring_verts, part_layer, part_val, align_axis="y"):
    """All-quad rounded cap for any even-length closed loop."""
    n = len(ring_verts)
    assert n >= 4 and n % 2 == 0
    if align_axis == "y":
        start_idx = min(range(n), key=lambda k: ring_verts[k].co.y)
    else:
        start_idx = max(range(n), key=lambda k: ring_verts[k].co.z)
    ordered = [ring_verts[(start_idx + k) % n] for k in range(n)]

    half = n // 2
    created = []
    for k in range(half - 1):
        v0 = ordered[k]
        v1 = ordered[k + 1]
        v2 = ordered[n - 2 - k]
        v3 = ordered[n - 1 - k]
        try:
            f = bm.faces.new((v0, v1, v2, v3))
            f[part_layer] = part_val
            created.append(f)
        except ValueError:
            pass
    return created


def extrude_appendage(bm, root_loop, n_steps, eval_section_fn, part_layer, part_val, blend_end=0.20):
    m = len(root_loop)
    root_verts = [v for (v, _) in root_loop]
    root_phis = [phi for (_, phi) in root_loop]
    root_cos = [v.co.copy() for v in root_verts]

    target_u0 = [eval_section_fn(0.0, phi) for phi in root_phis]
    root_offsets = [root_cos[k] - target_u0[k] for k in range(m)]

    prev_ring = root_verts
    for step in range(1, n_steps + 1):
        u = step / n_steps
        blend = 1.0 - smoothstep(0.0, blend_end, u)
        blend = blend * blend

        curr_ring = []
        for k in range(m):
            phi = root_phis[k]
            p = eval_section_fn(u, phi) + root_offsets[k] * blend
            curr_ring.append(bm.verts.new(p))

        for k in range(m):
            kn = (k + 1) % m
            try:
                f = bm.faces.new((prev_ring[k], prev_ring[kn], curr_ring[kn], curr_ring[k]))
                f[part_layer] = part_val
            except ValueError:
                pass
        prev_ring = curr_ring

    cap_ring_with_quads(bm, prev_ring, part_layer, part_val)
    return prev_ring


# ---------------------------------------------------------------------------
# Appendage Airfoil Evaluators — Iteration 3 (Zero-Flip Continuous Frames!)
# ---------------------------------------------------------------------------
def make_pectoral_evaluator(side_sign, root_center):
    """
    Iconic long scalloped Humpback pectoral fin (~2.38 m long, ~1/3 body length).
    Uses a GUARANTEED C-infinity continuous orthonormal frame (ZERO sign flips!)
    banked gracefully outward (~42 deg) so the broad scalloped wing blade reads
    sculpturally in 3/4 side view!
    """
    rx0, ry0, rz0 = root_center.x, root_center.y, root_center.z

    # 7 authentic humpback leading-edge scallop tubercles (larger mid-wrist, tapering to tip!)
    knob_centers = [0.16, 0.27, 0.38, 0.50, 0.62, 0.74, 0.85]
    knob_sizes = [0.044, 0.076, 0.084, 0.078, 0.068, 0.054, 0.036]
    knob_widths = [0.038, 0.040, 0.040, 0.038, 0.036, 0.033, 0.028]

    def eval_center(u):
        # Smooth organic wing sweep: hugs flanks sleekly (f06), sweeps gracefully back & slightly down (f10-f23)!
        lat = 0.72 * math.pow(u, 0.88) + 0.15 * math.sin(u * math.pi * 0.92)
        sweep_back = 2.22 * math.pow(u, 1.03) + 0.14 * u
        drop_z = -0.22 * math.sin(u * math.pi * 0.72) - 0.34 * math.pow(u, 1.15)
        tip_curl = 0.06 * math.pow(u, 2.4)
        return Vector((rx0 + side_sign * lat, ry0 + sweep_back, rz0 + drop_z + tip_curl))

    def eval_sec(u, phi):
        c = eval_center(u)
        eps = 1e-3
        sp_v = (eval_center(min(1.0, u + eps)) - eval_center(max(0.0, u - eps))).normalized()

        # Construct chord vector FIRST so the scalloped LEADING EDGE (+ch_v) points
        # FORWARD (-Y_b), OUTWARD (+side*X_b), and SLIGHTLY UP (+Z_b) like a real breaching humpback!
        # Zero sign flips possible because guide_lead is strictly ~75-95 deg from sp_v for all u!
        pitch_t = smoothstep(0.0, 0.65, u)
        guide_lead = Vector((
            side_sign * lerp(0.56, 0.72, pitch_t),
            lerp(-0.80, -0.62, pitch_t),
            lerp(0.18, 0.30, pitch_t),
        )).normalized()
        ch_v = (guide_lead - sp_v * guide_lead.dot(sp_v)).normalized()

        # Right-handed orthogonal dorsal/outer face normal (+th_v points UP +Z_b and gently outward!)
        # For side=+1: ch_v=(+0.7, -0.6, +0.25), sp_v=(+0.3, +0.9, -0.18)
        # ch_v x sp_v = ((-0.6)*(-0.18)-0.25*0.9, 0.25*0.3-0.7*(-0.18), 0.7*0.9-(-0.6)*0.3)
        #             = (-0.12, +0.20, +0.81) -> cleanly UP (+Z_b)!
        if side_sign > 0:
            th_v = ch_v.cross(sp_v).normalized()
        else:
            th_v = sp_v.cross(ch_v).normalized()

        # Broad graceful humpback wing chord (~0.60 m mid-fin, sleek tapered rounded wingtip!)
        chord = lerp(0.56, 0.16, math.pow(u, 1.38)) * (0.86 + 0.30 * math.sin(u * math.pi * 0.78))
        tip_round = math.sqrt(max(0.05, 1.0 - math.pow(smoothstep(0.86, 1.0, u), 2.0) * 0.88))
        chord *= tip_round
        thick = lerp(0.145, 0.025, math.pow(u, 0.80)) * tip_round

        # Leading-edge tubercles/scallops (bold, organic, proudly visible on upper-front edge!)
        scallop = 0.0
        for kc, ks, kw in zip(knob_centers, knob_sizes, knob_widths):
            d = (u - kc) / kw
            if abs(d) < 3.0:
                scallop += ks * math.exp(-d * d)

        trail_wave = 0.018 * math.sin(u * math.pi * 7.0) * math.sin(u * math.pi)

        cos_p = math.cos(phi)  # +1 leading edge (forward-outward-up), -1 trailing edge (back-inward-down)
        sin_p = math.sin(phi)  # +1 dorsal/top wing surface, -1 ventral/bottom wing surface

        foil_t = math.sqrt(max(0.08, 1.0 - (0.5 * (1.0 - cos_p)) ** 1.7)) * (0.64 + 0.46 * max(0.0, cos_p + 0.25))
        lead_bump = scallop * math.pow(max(0.0, cos_p), 1.65)
        trail_bump = trail_wave * math.pow(max(0.0, -cos_p), 1.6)
        local_c = cos_p * chord * 0.5 + lead_bump - trail_bump
        local_t = sin_p * thick * foil_t

        return c + ch_v * local_c + th_v * local_t

    return eval_sec


def make_dorsal_evaluator():
    """
    Compact, fleshy-rooted, smoothly curved-back falcate humpback dorsal fin
    blending organically out of the dorsal hump.
    """
    base_s = 0.628
    base_y = base_s * WHALE_LENGTH
    base_z = spine_z(base_s) + eval_profile(DORSAL_PROFILE, base_s) + 0.055

    def eval_sec(u, phi):
        h = u * 0.275
        sweep_back = 0.07 * u + 0.34 * math.pow(u, 1.50)
        tip_round = math.sqrt(max(0.06, 1.0 - math.pow(smoothstep(0.74, 1.0, u), 2.0) * 0.86))
        chord = lerp(0.64, 0.16, math.pow(u, 0.78)) * tip_round
        thick = lerp(0.155, 0.026, math.pow(u, 0.74)) * tip_round

        cos_p = math.cos(phi)  # +1 leading edge (-Y_b), -1 trailing edge (+Y_b)
        sin_p = math.sin(phi)

        foil_t = 0.68 + 0.42 * max(0.0, cos_p + 0.2)
        local_c = cos_p * chord * 0.5
        local_t = sin_p * thick * foil_t

        x = -local_t
        y = base_y + sweep_back - local_c
        z = base_z + h
        return Vector((x, y, z))

    return eval_sec


def make_fluke_evaluator(side_sign, root_center):
    """
    Broad horizontal crescent humpback tail flukes (~3.12 m span) with crisp
    unobstructed median V-notch, scalloped concave trailing edge, and graceful arch!
    """
    ry0 = root_center.y
    rz0 = root_center.z

    def eval_sec(u, phi):
        lat = 0.055 + 1.52 * math.pow(u, 0.86)
        # Sweeps cleanly backward from peduncle root out to graceful curved wingtips at y = 7.0 m
        sweep_center = 0.08 + 0.72 * math.pow(u, 1.22)

        lobe_mid = math.sin(math.pow(clamp(u, 0.0, 1.0), 0.72) * math.pi)
        tip_round = math.sqrt(max(0.04, 1.0 - math.pow(smoothstep(0.85, 1.0, u), 2.0) * 0.92))
        chord = (0.09 + 0.90 * lobe_mid + (1.0 - smoothstep(0.0, 0.18, u)) * 0.20) * tip_round

        # Deep, dramatic V-notch right at centerline (peduncle ends cleanly at s=0.910 -> ZERO center spike!)
        notch_cut = (1.0 - smoothstep(0.0, 0.24, u)) * 0.28

        # Authentic organic humpback scalloped trailing edge
        trail_scallop = (
            0.032 * math.sin(u * math.pi * 8.0)
            + 0.015 * math.sin(u * math.pi * 15.0 + 0.6)
        ) * smoothstep(0.14, 0.30, u) * (1.0 - smoothstep(0.84, 0.98, u))

        thick = lerp(0.105, 0.014, math.pow(u, 0.76)) * tip_round

        # Graceful swimming-stroke camber/droop + subtle 3/4 pitch so broad flukes shine in side view!
        camber_z = 0.06 * math.sin(u * math.pi * 0.82) - 0.24 * math.pow(u, 1.85)
        fluke_pitch = 0.22 * smoothstep(0.05, 0.85, u)

        cos_p = math.cos(phi)  # +1 leading edge (-Y_b), -1 trailing edge (+Y_b)
        sin_p = math.sin(phi)  # +1 dorsal (+Z_b), -1 ventral (-Z_b)

        foil_t = 0.66 + 0.44 * max(0.0, cos_p + 0.15)
        trail_mod = (notch_cut - trail_scallop) * math.pow(max(0.0, -cos_p), 1.55)
        local_c = cos_p * chord * 0.5 + trail_mod
        local_t = sin_p * thick * foil_t

        dy_c = -local_c * math.cos(fluke_pitch) - local_t * math.sin(fluke_pitch)
        dz_c = local_c * math.sin(fluke_pitch) + local_t * math.cos(fluke_pitch)

        x = side_sign * lat
        y = ry0 + sweep_center + dy_c
        z = rz0 + camber_z + dz_c
        return Vector((x, y, z))

    return eval_sec


# ---------------------------------------------------------------------------
# High-Resolution Anatomical Sculpting Pass (Post-Subsurf, Pre-Decimate)
# ---------------------------------------------------------------------------
def build_tubercle_list():
    """Humpback sensory head tubercles: lateral rostrum rows, median ridge, chin cluster."""
    tubs = []
    # 1. Left & Right lateral rostrum rim knobs (9 organic dome knobs per side)
    lat_s = [0.020, 0.040, 0.062, 0.086, 0.111, 0.137, 0.163, 0.188, 0.210]
    for idx, s in enumerate(lat_s):
        th = lerp(0.28 * math.pi, 0.35 * math.pi, idx / (len(lat_s) - 1))
        h = lerp(0.026, 0.042, math.sin((idx + 0.6) / (len(lat_s) + 0.2) * math.pi))
        tubs.append((s, th, 0.0105, 0.13, h))
        tubs.append((s, 2.0 * math.pi - th, 0.0105, 0.13, h))

    # 2. Median dorsal rostrum ridge knobs (6 distinct domes)
    for idx, s in enumerate([0.026, 0.054, 0.084, 0.116, 0.148, 0.180]):
        h = lerp(0.024, 0.034, math.sin((idx + 0.5) / 6.0 * math.pi))
        tubs.append((s, 0.0, 0.011, 0.15, h))

    # 3. Chin tip cluster & lower jaw mandibular tubercles
    tubs.append((0.015, math.pi, 0.010, 0.20, 0.030))
    for s_c, th_off, h_c in [
        (0.020, 0.17 * math.pi, 0.028),
        (0.036, 0.27 * math.pi, 0.024),
        (0.060, 0.34 * math.pi, 0.022),
        (0.092, 0.37 * math.pi, 0.020),
        (0.130, 0.38 * math.pi, 0.018),
    ]:
        tubs.append((s_c, math.pi - th_off, 0.010, 0.13, h_c))
        tubs.append((s_c, math.pi + th_off, 0.010, 0.13, h_c))

    return tubs


def sculpt_highres_details(mesh_obj):
    bm = bmesh.new()
    bm.from_mesh(mesh_obj.data)
    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    bm.normal_update()

    part_layer = bm.faces.layers.float.get("part_id")
    tubs = build_tubercle_list()

    for v in bm.verts:
        if part_layer is not None and v.link_faces:
            if max(f[part_layer] for f in v.link_faces) > 0.25:
                continue

        x, y, z = v.co.x, v.co.y, v.co.z
        s = clamp(y / WHALE_LENGTH, 0.0, 1.0)
        cz = spine_z(s)
        dz = z - cz

        theta = math.atan2(x, dz)
        if theta < 0.0:
            theta += 2.0 * math.pi
        theta_sym = theta if theta <= math.pi else (2.0 * math.pi - theta)
        cos_t = math.cos(theta)
        nrm = v.normal

        disp_n = 0.0

        # 1. Silky-Smooth Deep Curved Mouthline Cleft + Rolled Upper & Lower Jaw Lips!
        # Wider Gaussian (0.088 rad) spans 2+ high-res quads so zero stair-stepping occurs!
        if 0.008 < s < 0.272:
            m_th = mouthline_theta(s)
            d_th = theta_sym - m_th
            jaw_env = smoothstep(0.010, 0.032, s) * (1.0 - smoothstep(0.225, 0.268, s))
            groove = math.exp(-((d_th / 0.086) ** 2)) * jaw_env
            disp_n -= groove * 0.068
            upper_lip = math.exp(-(((d_th + 0.135) / 0.080) ** 2)) * jaw_env
            lower_lip = math.exp(-(((d_th - 0.145) / 0.090) ** 2)) * jaw_env
            disp_n += upper_lip * 0.022 + lower_lip * 0.026

        # 2. Rostrum & Chin Tubercles (crisp 3D organic domes!)
        if 0.008 < s < 0.225:
            for (ts, tth, rs, rth, th_h) in tubs:
                ds = (s - ts) / rs
                if abs(ds) > 2.8:
                    continue
                dt = angle_diff(theta, tth) / rth
                if abs(dt) > 2.8:
                    continue
                r2 = ds * ds + dt * dt
                if r2 < 7.0:
                    disp_n += th_h * math.exp(-r2)

        # 3. Prominent Sculpted Eye Brow Boss, Almond Lid Crease & Eyeball (s=0.215, z=+0.05)
        # Matches AuroraMaterials.js eyePupil at spineS=0.215, vLocalPos.y=0.04!
        if 0.160 < s < 0.268 and abs(x) > 0.35:
            eye_s = 0.215
            eye_z = 0.050
            es = (s - eye_s) / 0.021
            ez = (z - eye_z) / 0.095
            er2 = es * es + ez * ez
            if er2 < 9.5:
                # Prominent arched brow/cheek prominence clearly perched above mouth corner!
                boss = math.exp(-er2 * 0.42)
                # Upper brow arch extra fullness
                brow_arch = math.exp(-(((s - eye_s) / 0.018) ** 2 + ((z - (eye_z + 0.055)) / 0.045) ** 2))
                r_eye = math.sqrt(((s - eye_s) / 0.012) ** 2 + ((z - eye_z) / 0.048) ** 2)
                lid_groove = math.exp(-(((r_eye - 0.88) / 0.32) ** 2))
                eyeball = math.exp(-(r_eye * r_eye * 2.0))
                disp_n += boss * 0.088 + brow_arch * 0.032 - lid_groove * 0.050 + eyeball * 0.024

        # 4. Blowhole Splashguard Crest & Twin Nostril Dimples (s=0.214, dorsal)
        if 0.175 < s < 0.255 and cos_t > 0.72:
            bs = (s - 0.214) / 0.022
            bx = x / 0.135
            br2 = bs * bs + bx * bx
            if br2 < 6.0:
                crest = math.exp(-br2) * 0.048
                slit_l = math.exp(-(((s - 0.216) / 0.008) ** 2 + ((x - 0.038) / 0.017) ** 2))
                slit_r = math.exp(-(((s - 0.216) / 0.008) ** 2 + ((x + 0.038) / 0.017) ** 2))
                disp_n += crest - (slit_l + slit_r) * 0.026

        # 5. Real Physical 3D Ventral Throat Pleats (s=0.024..0.55, ~16 crisp corduroy ribs!)
        if 0.020 < s < 0.57 and cos_t < -0.08:
            throat_s = smoothstep(0.024, 0.072, s) * (1.0 - smoothstep(0.41, 0.55, s))
            ventral_ang = smoothstep(-0.18, -0.44, cos_t)
            pleat_mask = throat_s * ventral_ang
            if pleat_mask > 0.004:
                d_ventral = theta - math.pi
                phase = d_ventral * PLEAT_FULL_CYCLES
                c_val = 0.5 + 0.5 * math.cos(phase)
                rib_profile = math.pow(max(1e-6, c_val), 0.52) * 2.0 - 1.0
                amp = 0.024 * pleat_mask * (0.76 + 0.24 * math.sin(clamp((s - 0.02) / 0.50, 0.0, 1.0) * math.pi))
                disp_n += rib_profile * amp

        # 6. Subtle Caudal Peduncle Dorsal Knuckles (s=0.70..0.84)
        if 0.68 < s < 0.85 and cos_t > 0.74:
            knuckle_env = smoothstep(0.70, 0.74, s) * (1.0 - smoothstep(0.81, 0.85, s))
            if knuckle_env > 0.01:
                ridge_w = math.exp(-((theta_sym / 0.20) ** 2))
                knuck = 0.5 + 0.5 * math.cos((s - 0.72) * 2.0 * math.pi * 22.0)
                disp_n += knuckle_env * ridge_w * knuck * 0.014

        if abs(disp_n) > 1e-6:
            v.co += nrm * disp_n

    # One very gentle tangential polish pass (0.14) to make all sculpted transitions organically silky!
    bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=0.14, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.normal_update()
    bm.to_mesh(mesh_obj.data)
    bm.free()
    mesh_obj.data.update()


# ---------------------------------------------------------------------------
# Final Vertex Attributes (UV + COLOR_0 WhaleData) on Decimated Mesh
# ---------------------------------------------------------------------------
def assign_final_attributes(mesh_obj):
    mesh = mesh_obj.data
    n_verts = len(mesh.vertices)

    part_attr = mesh.attributes.get("part_id")
    vert_part_sum = [0.0] * n_verts
    vert_part_cnt = [0] * n_verts

    if part_attr is not None and part_attr.domain == "FACE":
        face_vals = [0.0] * len(mesh.polygons)
        part_attr.data.foreach_get("value", face_vals)
        for p_idx, poly in enumerate(mesh.polygons):
            pv = face_vals[p_idx]
            for vi in poly.vertices:
                vert_part_sum[vi] += pv
                vert_part_cnt[vi] += 1

    tubs = build_tubercle_list()

    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[0])
    col_attr = mesh.color_attributes.new(name="WhaleData", type="FLOAT_COLOR", domain="POINT")
    mesh.color_attributes.active_color = col_attr
    mesh.color_attributes.render_color_index = 0

    while len(mesh.uv_layers) > 0:
        mesh.uv_layers.remove(mesh.uv_layers[0])
    uv_layer = mesh.uv_layers.new(name="UVMap")
    mesh.uv_layers.active = uv_layer

    vert_uvs = [(0.0, 0.5)] * n_verts
    rgba_flat = [0.0] * (n_verts * 4)
    part_counts = {0: 0, 1: 0, 2: 0, 3: 0}

    for vi, vert in enumerate(mesh.vertices):
        x, y, z = vert.co.x, vert.co.y, vert.co.z
        s = clamp(y / WHALE_LENGTH, 0.0, 1.0)
        cz = spine_z(s)
        dz = z - cz

        if vert_part_cnt[vi] > 0:
            part_id = clamp(int(round(vert_part_sum[vi] / vert_part_cnt[vi])), 0, 3)
        else:
            part_id = 0
        part_counts[part_id] += 1

        theta = math.atan2(x, dz)
        if theta < 0.0:
            theta += 2.0 * math.pi
        theta_sym = theta if theta <= math.pi else (2.0 * math.pi - theta)
        cos_t = math.cos(theta)

        # Phase-locked UV for ventral pleats!
        d_ventral = theta - math.pi
        uv_u = s
        uv_v = 0.5 + d_ventral * (PLEAT_FULL_CYCLES / (2.0 * math.pi * 18.0))
        vert_uvs[vi] = (uv_u, uv_v)

        belly_mask = 0.0
        edge_detail = 0.0

        if part_id == 0:
            throat_s = smoothstep(0.024, 0.072, s) * (1.0 - smoothstep(0.41, 0.55, s))
            ventral_ang = smoothstep(-0.18, -0.44, cos_t)
            belly_mask = throat_s * ventral_ang * 0.66

            if 0.010 < s < 0.265:
                m_th = mouthline_theta(s)
                jaw_env = smoothstep(0.010, 0.032, s) * (1.0 - smoothstep(0.220, 0.265, s))
                mouth_glow = math.exp(-(((theta_sym - m_th) / 0.100) ** 2)) * jaw_env
                edge_detail = max(edge_detail, mouth_glow * 0.70)

            if 0.008 < s < 0.222:
                for (ts, tth, rs, rth, _) in tubs:
                    ds = (s - ts) / (rs * 1.15)
                    if abs(ds) > 2.2:
                        continue
                    dt = angle_diff(theta, tth) / (rth * 1.15)
                    r2 = ds * ds + dt * dt
                    if r2 < 4.5:
                        edge_detail = max(edge_detail, math.exp(-r2) * 0.78)

            if 0.170 < s < 0.260 and abs(x) > 0.42:
                es = (s - 0.215) / 0.020
                ez = (z - 0.050) / 0.090
                er2 = es * es + ez * ez
                if er2 < 4.5:
                    edge_detail = max(edge_detail, math.exp(-er2 * 0.6) * 0.80)

        elif part_id == 1:
            dx = abs(x) - 0.76
            dy = y - 2.18
            span_est = clamp(math.sqrt(max(0.0, dx * dx + dy * dy)) / 2.28, 0.0, 1.0)
            edge_detail = clamp(0.18 + 0.78 * math.pow(span_est, 0.68), 0.0, 1.0)

        elif part_id == 2:
            base_z = spine_z(0.628) + eval_profile(DORSAL_PROFILE, 0.628) + 0.05
            h_est = clamp((z - base_z) / 0.28, 0.0, 1.0)
            edge_detail = smoothstep(0.12, 0.95, h_est) * 0.82

        elif part_id == 3:
            span_est = clamp(abs(x) / 1.56, 0.0, 1.0)
            trail_est = smoothstep(6.24, 6.96, y)
            edge_detail = clamp(0.22 + 0.64 * math.pow(span_est, 0.62) + 0.26 * trail_est, 0.0, 1.0)

        rgba_flat[vi * 4 + 0] = s
        rgba_flat[vi * 4 + 1] = clamp(belly_mask, 0.0, 1.0)
        rgba_flat[vi * 4 + 2] = part_id / 3.0
        rgba_flat[vi * 4 + 3] = clamp(edge_detail, 0.0, 1.0)

    col_attr.data.foreach_set("color", rgba_flat)

    uv_data = uv_layer.data
    for poly in mesh.polygons:
        for li in poly.loop_indices:
            vi = mesh.loops[li].vertex_index
            uv_data[li].uv = vert_uvs[vi]

    if part_attr is not None:
        mesh.attributes.remove(part_attr)

    mesh.update()
    print(f"[whale] part vertex counts: body={part_counts[0]}, pec={part_counts[1]}, dorsal={part_counts[2]}, fluke={part_counts[3]}")


# ---------------------------------------------------------------------------
# Main Whale Mesh Builder
# ---------------------------------------------------------------------------
def build_whale_object():
    bm = bmesh.new()
    part_layer = bm.faces.layers.float.new("part_id")

    segs = 72  # higher circumferential resolution -> silky mouthline & crisp 3D pleats!
    s_list, pec_rng, dorsal_rng, fluke_rng = build_s_rings()
    n_rings = len(s_list)

    grid = []
    for s in s_list:
        ring = []
        for j in range(segs):
            theta = (j / segs) * 2.0 * math.pi
            ring.append(bm.verts.new(body_point(s, theta)))
        grid.append(ring)

    for i in range(n_rings - 1):
        for j in range(segs):
            jn = (j + 1) % segs
            f = bm.faces.new((grid[i][j], grid[i][jn], grid[i + 1][jn], grid[i + 1][j]))
            f[part_layer] = 0.0

    cap_ring_with_quads(bm, list(reversed(grid[0])), part_layer, 0.0, align_axis="z")
    cap_ring_with_quads(bm, list(grid[-1]), part_layer, 0.0, align_axis="z")

    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    # Pectoral Fins: j=18 is +X (pi/2), j=36 is ventral (pi), j=54 is -X (3pi/2)
    # Left lower flank: j=20..24 (4 segs), Right lower flank mirror: j=48..52 (4 segs)
    pec_i0, pec_i1 = pec_rng
    for side_sign, j0, j1 in [(+1, 20, 24), (-1, 48, 52)]:
        loop = ordered_patch_boundary(grid, pec_i0, pec_i1, j0, j1, segs, outward_sign=1)
        # Compute exact root patch centroid so shoulder blends with ZERO armpit pinch!
        root_center = sum((v.co for (v, _) in loop), Vector((0.0, 0.0, 0.0))) / len(loop)
        delete_patch_interior(bm, grid, pec_i0, pec_i1, j0, j1, segs)
        if side_sign < 0:
            loop = [(v, (2.0 * math.pi - phi) % (2.0 * math.pi)) for (v, phi) in loop]
        eval_fn = make_pectoral_evaluator(side_sign, root_center)
        extrude_appendage(bm, loop, n_steps=32, eval_section_fn=eval_fn, part_layer=part_layer, part_val=1.0, blend_end=0.22)

    # Dorsal Fin straddling j=0 (segs-2..segs+2)
    dor_i0, dor_i1 = dorsal_rng
    dor_loop = ordered_patch_boundary(grid, dor_i0, dor_i1, segs - 2, segs + 2, segs, outward_sign=1)
    delete_patch_interior(bm, grid, dor_i0, dor_i1, segs - 2, segs + 2, segs)
    extrude_appendage(bm, dor_loop, n_steps=12, eval_section_fn=make_dorsal_evaluator(), part_layer=part_layer, part_val=2.0, blend_end=0.20)

    # Tail Flukes: Left +X (j=16..20), Right -X (j=52..56)
    flk_i0, flk_i1 = fluke_rng
    for side_sign, j0, j1 in [(+1, 16, 20), (-1, 52, 56)]:
        loop = ordered_patch_boundary(grid, flk_i0, flk_i1, j0, j1, segs, outward_sign=1)
        root_center = sum((v.co for (v, _) in loop), Vector((0.0, 0.0, 0.0))) / len(loop)
        delete_patch_interior(bm, grid, flk_i0, flk_i1, j0, j1, segs)
        if side_sign < 0:
            loop = [(v, (2.0 * math.pi - phi) % (2.0 * math.pi)) for (v, phi) in loop]
        eval_fn = make_fluke_evaluator(side_sign, root_center)
        extrude_appendage(bm, loop, n_steps=26, eval_section_fn=eval_fn, part_layer=part_layer, part_val=3.0, blend_end=0.16)

    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("AuroraHumpbackWhaleMesh")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("AuroraHumpbackWhale", mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)

    print(f"[whale] base quad cage: {len(mesh.vertices)} verts, {len(mesh.polygons)} polys")

    # Catmull-Clark Subdivision level 1 -> ~34k smooth organic quads
    sub = obj.modifiers.new(name="Subsurf", type="SUBSURF")
    sub.levels = 1
    sub.render_levels = 1
    sub.subdivision_type = "CATMULL_CLARK"
    bpy.ops.object.modifier_apply(modifier=sub.name)
    print(f"[whale] post-subsurf: {len(obj.data.vertices)} verts, {len(obj.data.polygons)} polys")

    # High-res anatomical sculpting pass
    sculpt_highres_details(obj)

    # Triangulate -> symmetric Collapse Decimate to ~10.6k tris
    bm_t = bmesh.new()
    bm_t.from_mesh(obj.data)
    bmesh.ops.triangulate(bm_t, faces=bm_t.faces, quad_method="BEAUTY", ngon_method="BEAUTY")
    bmesh.ops.recalc_face_normals(bm_t, faces=bm_t.faces)
    bm_t.to_mesh(obj.data)
    bm_t.free()
    obj.data.update()

    pre_tris = len(obj.data.polygons)
    ratio = clamp(TARGET_TRIS / max(1, pre_tris), 0.05, 1.0)
    dec = obj.modifiers.new(name="Decimate", type="DECIMATE")
    dec.decimate_type = "COLLAPSE"
    dec.ratio = ratio
    dec.use_collapse_triangulate = True
    dec.use_symmetry = True
    dec.symmetry_axis = "X"
    bpy.ops.object.modifier_apply(modifier=dec.name)

    bm_f = bmesh.new()
    bm_f.from_mesh(obj.data)
    bmesh.ops.triangulate(bm_f, faces=bm_f.faces, quad_method="BEAUTY", ngon_method="BEAUTY")
    bmesh.ops.recalc_face_normals(bm_f, faces=bm_f.faces)
    bm_f.to_mesh(obj.data)
    bm_f.free()

    obj.data.polygons.foreach_set("use_smooth", [True] * len(obj.data.polygons))
    obj.data.update()

    # Normalize snout-to-tail length cleanly to 7.0 m with snout at y=0.0
    xs = [v.co.x for v in obj.data.vertices]
    ys = [v.co.y for v in obj.data.vertices]
    zs = [v.co.z for v in obj.data.vertices]
    min_y, max_y = min(ys), max(ys)
    cur_len = max_y - min_y
    if abs(min_y) > 1e-4 or abs(cur_len - WHALE_LENGTH) > 1e-3:
        scale_y = WHALE_LENGTH / cur_len
        for v in obj.data.vertices:
            v.co.y = (v.co.y - min_y) * scale_y
        obj.data.update()
        ys = [v.co.y for v in obj.data.vertices]

    print(
        f"[whale] final decimated mesh: {len(obj.data.vertices)} verts, {len(obj.data.polygons)} tris | "
        f"X=[{min(xs):.3f}, {max(xs):.3f}] Y=[{min(ys):.3f}, {max(ys):.3f}] Z=[{min(zs):.3f}, {max(zs):.3f}]"
    )

    assign_final_attributes(obj)

    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)
    return obj


# ---------------------------------------------------------------------------
# Export GLB
# ---------------------------------------------------------------------------
def export_whale_glb(obj):
    os.makedirs(os.path.dirname(GLB_OUT), exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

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
    print(f"[whale] exported GLB -> {GLB_OUT} ({size_kb:.1f} KB)")


# ---------------------------------------------------------------------------
# Preview Rendering (Rich Sculpted Teal + AO Crevice Shading + Crisp Rim)
# ---------------------------------------------------------------------------
def setup_preview_material(obj):
    mat = bpy.data.materials.new(name="WhalePreviewMat")
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.36
    bsdf.inputs["Specular IOR Level"].default_value = 0.58

    ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
    ao.samples = 16
    ao.inputs["Distance"].default_value = 0.45

    mix_col = nt.nodes.new("ShaderNodeMix")
    mix_col.data_type = "RGBA"
    mix_col.inputs["A"].default_value = (0.015, 0.14, 0.18, 1.0)
    mix_col.inputs["B"].default_value = (0.12, 0.56, 0.54, 1.0)
    nt.links.new(ao.outputs["AO"], mix_col.inputs["Factor"])
    nt.links.new(mix_col.outputs["Result"], bsdf.inputs["Base Color"])

    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.24
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.58
    ramp.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
    ramp.color_ramp.elements[1].position = 0.96
    ramp.color_ramp.elements[1].color = (0.48, 0.98, 0.92, 1.0)

    nt.links.new(lw.outputs["Facing"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.42
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    obj.data.materials.clear()
    obj.data.materials.append(mat)


def add_light(name, kind, loc, rot_deg, energy, color, size=3.0):
    ld = bpy.data.lights.new(name=name, type=kind)
    ld.energy = energy
    ld.color = color
    if kind == "AREA":
        ld.size = size
    lo = bpy.data.objects.new(name=name, object_data=ld)
    lo.location = loc
    lo.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    bpy.context.collection.objects.link(lo)
    return lo


def look_at(cam_obj, target):
    direction = Vector(target) - cam_obj.location
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def render_previews(obj):
    os.makedirs(PREVIEW_DIR, exist_ok=True)
    setup_preview_material(obj)

    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.image_settings.file_format = "PNG"
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = "AgX"

    world = bpy.data.worlds.new("PreviewWorld")
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.012, 0.022, 0.044, 1.0)
        bg.inputs["Strength"].default_value = 0.6
    scene.world = world

    add_light("KeyLight", "AREA", (6.5, -0.5, 4.8), (54, 0, 122), 1600, (0.88, 0.98, 1.0), size=3.2)
    add_light("RimTop", "AREA", (-4.8, 4.8, 5.2), (52, 0, -52), 1400, (0.50, 0.95, 1.0), size=4.0)
    add_light("BellyRake", "AREA", (5.2, -0.8, -3.4), (128, 0, 132), 780, (0.38, 0.92, 0.86), size=2.8)
    add_light("VioletAccent", "AREA", (-5.5, 2.8, -0.8), (82, 0, -90), 500, (0.80, 0.34, 1.0), size=3.0)

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 42.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    # 1. Hero Side 3/4 View
    cam_obj.location = (6.8, -1.6, 0.65)
    look_at(cam_obj, (0.0, 3.30, -0.10))
    scene.render.filepath = PREVIEW_HERO
    bpy.ops.render.render(write_still=True)
    print(f"[whale] rendered hero 3/4 preview -> {PREVIEW_HERO}")

    # 2. Ventral-Jaw 3/4 Diagnostic
    scene.render.resolution_x = 960
    scene.render.resolution_y = 540
    cam_obj.location = (4.8, -2.6, -2.0)
    look_at(cam_obj, (0.0, 2.85, -0.15))
    scene.render.filepath = PREVIEW_ALT
    bpy.ops.render.render(write_still=True)
    print(f"[whale] rendered ventral 3/4 diagnostic -> {PREVIEW_ALT}")

    # 3. Full Top-3/4 Diagnostic (pulled slightly wider to frame entire fluke wingspan + V-notch!)
    cam_obj.location = (4.8, 8.8, 7.2)
    look_at(cam_obj, (0.0, 3.60, 0.0))
    scene.render.filepath = PREVIEW_TOP
    bpy.ops.render.render(write_still=True)
    print(f"[whale] rendered top-back diagnostic -> {PREVIEW_TOP}")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def main():
    clear_scene()
    whale_obj = build_whale_object()
    export_whale_glb(whale_obj)
    render_previews(whale_obj)


if __name__ == "__main__":
    main()
