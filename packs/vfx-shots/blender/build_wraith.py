"""
Headless Blender 5.1 procedural + cloth-simulated Hooded Wraith builder for
Banshee Requiem ("banshee").  [Iteration 3: seamless rounded cowl hood without
edge separation, continuous sloped mantle with heavy diagonal shoulder/chest folds,
organic pleated ragged bell sleeves, expressive clawed hands, 8 sweeping tattered
cloak panels, zero-warning valid mesh]

Run:
  "C:\\Program Files\\Blender Foundation\\Blender 5.1\\blender.exe" \
      -b --factory-startup -P blender/build_wraith.py

Outputs:
  - public/models/banshee/wraith.glb   (Y-up, +Z forward, ~6-10k tris, COLOR_0 -> aMeta)
  - blender/previews/wraith.png        (3/4 front hero render for visual inspection)

Coordinate convention (matching procedural buildWraithGeometry in BansheeGeometry.js):
  Blender Z-up, -Y forward  --[export_yup=True]-->  Three.js Y-up, +Z forward:
    X_three =  X_blender
    Y_three =  Z_blender   (hood crown ~ +0.86, chest origin = 0.0, ragged hem ~ -1.85..-2.75)
    Z_three = -Y_blender   (face arch & hands reach toward +Z_three / -Y_blender;
                            lower robe trails toward -Z_three / +Y_blender)

Vertex color attribute `WraithMeta` (FLOAT_COLOR, domain POINT -> glTF COLOR_0 VEC4):
    R = partId / 2.0          (0.0 = outer cloth, 0.5 = inner hood void, 1.0 = bony hands)
    G = clothWeight           (0.0 = rigid hood/shoulder -> 1.0 = trailing ragged strip tips;
                               0.14 on wrist cuff & hands so hands stay locked in sleeves)
    B = tatterPhase           (0.0..1.0 flutter phase + lower-hem frayed edge mask)
    A = (sideSign + 1.0)*0.5  (0.5 = torso/hood/strips, 0.0 = right arm/hand, 1.0 = left arm/hand)
"""

import math
import os

import bpy
import bmesh
from mathutils import Vector


# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(SCRIPT_DIR)
GLB_OUT = os.path.join(REPO_ROOT, "public", "models", "banshee", "wraith.glb")
PREVIEW_DIR = os.path.join(SCRIPT_DIR, "previews")
PREVIEW_HERO = os.path.join(PREVIEW_DIR, "wraith.png")
PREVIEW_ALT = os.path.join(PREVIEW_DIR, "wraith_alt.png")

CLOTH_SIM_FRAME = 20


def clamp(x, lo, hi):
    return lo if x < lo else (hi if x > hi else x)


def smoothstep(e0, e1, x):
    t = clamp((x - e0) / (e1 - e0 if abs(e1 - e0) > 1e-8 else 1e-8), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def lerp(a, b, t):
    return a + (b - a) * t


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


# ---------------------------------------------------------------------------
# Natural Bent-Elbow Forward-Reaching Arm Spine
# Anchored cleanly at sloped shoulder height (no upward ledge!) -> bent elbow ->
# forward-reaching forearm & downward-grasping clawed hand.
# ---------------------------------------------------------------------------
def eval_arm_spine(side, t, p0_override=None):
    p0 = p0_override if p0_override is not None else Vector((side * 0.25, -0.02, -0.04))
    p1 = Vector((side * 0.43, -0.10, -0.20))  # sloped upper arm dropping gracefully out & down
    p2 = Vector((side * 0.50, -0.30, -0.38))  # bent elbow tucked low
    p3 = Vector((side * 0.46, -0.60, -0.36))  # forearm reaching forward toward target!
    u = 1.0 - t
    return (
        p0 * (u * u * u)
        + p1 * (3.0 * u * u * t)
        + p2 * (3.0 * u * t * t)
        + p3 * (t * t * t)
    )


def eval_arm_frame(side, t, p0_override=None):
    eps = 0.01
    p = eval_arm_spine(side, t, p0_override)
    p0 = eval_arm_spine(side, max(0.0, t - eps), p0_override)
    p1 = eval_arm_spine(side, min(1.0, t + eps), p0_override)
    tan = (p1 - p0).normalized()
    world_up = Vector((0.0, 0.0, 1.0))
    lat = tan.cross(world_up)
    if lat.length < 1e-4:
        lat = Vector((side, 0.0, 0.0))
    else:
        lat.normalize()
    if lat.x * side < 0.0:
        lat = -lat
    up = lat.cross(tan).normalized()
    if up.z < 0.0:
        up = -up
    return p, tan, up, lat


# ---------------------------------------------------------------------------
# 1. Invisible Support Mannequin Collider (Head, Sloped Shoulders, Arms)
# ---------------------------------------------------------------------------
def add_capsule_part(bm, sample_fn, n_rings, n_segs):
    rings = []
    for i in range(n_rings + 1):
        t = i / n_rings
        ring = []
        for j in range(n_segs):
            ang = (j / n_segs) * 2.0 * math.pi
            ring.append(bm.verts.new(sample_fn(t, ang)))
        rings.append(ring)
    for i in range(n_rings):
        for j in range(n_segs):
            jn = (j + 1) % n_segs
            bm.faces.new((rings[i][j], rings[i][jn], rings[i + 1][jn], rings[i + 1][j]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])


def build_collider_mannequin():
    bm = bmesh.new()

    def torso_head(t, ang):
        z = lerp(0.76, -0.62, t)
        if z > 0.24:
            u = clamp((0.76 - z) / 0.52, 0.0, 1.0)
            s = math.sin(max(0.05, min(0.95, u)) * math.pi) ** 0.85
            rx = 0.140 * s
            ry = 0.172 * s
            yc = 0.030 - 0.025 * math.sin(u * math.pi)
        elif z > 0.02:
            u = (0.24 - z) / 0.22
            rx = lerp(0.088, 0.255, smoothstep(0.0, 1.0, u))
            ry = lerp(0.092, 0.148, smoothstep(0.0, 1.0, u))
            yc = lerp(0.025, 0.015, u)
        else:
            u = clamp((0.02 - z) / 0.64, 0.0, 1.0)
            sh = math.exp(-((u - 0.04) / 0.18) ** 2)
            rx = 0.160 + 0.095 * sh - 0.032 * u
            ry = 0.122 + 0.025 * sh + 0.015 * u
            yc = 0.015 + 0.11 * (u ** 1.3)
        return Vector((math.sin(ang) * rx, yc - math.cos(ang) * ry, z))

    add_capsule_part(bm, torso_head, 24, 24)

    for side in (-1.0, 1.0):
        def arm_fn(t, ang, s=side):
            p, _, up, lat = eval_arm_frame(s, t)
            end_cap = math.sin(clamp(t, 0.03, 0.97) * math.pi) ** 0.22
            r = lerp(0.068, 0.042, t) * end_cap
            return p + lat * (math.cos(ang) * r) + up * (math.sin(ang) * r)

        add_capsule_part(bm, arm_fn, 14, 14)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("WraithColliderMesh")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("WraithCollider", mesh)
    bpy.context.collection.objects.link(obj)
    col_mod = obj.modifiers.new(name="Collision", type="COLLISION")
    col_mod.settings.thickness_outer = 0.014
    col_mod.settings.thickness_inner = 0.020
    col_mod.settings.cloth_friction = 5.0
    return obj


# ---------------------------------------------------------------------------
# 2. Unified Heavy-Drapery Cloth Garment Pattern
#    - Seamless rounded draped hood dome (continuous brow overhang, ZERO split visor!)
#    - Heavy diagonal drapery folds over shoulders & chest
#    - Long flowing gathered robe splitting lower down into 8 broad jagged cloth panels
#    - Two soft pleated gothic bell sleeves with ragged scalloped cuff hems
# ---------------------------------------------------------------------------
# 8 irregular torn strips around circumference (sum = 72 columns!)
STRIP_DEFS = [
    # (col_width, slit_v, drop_len, skew_rad, tip_w_frac, wave_phase)
    (9,  0.70, 0.92,  0.03, 0.14, 0.2),   # 0: front-left medium tattered panel
    (9,  0.66, 1.32, -0.04, 0.12, 1.1),   # 1: side-front-left sweeping panel
    (10, 0.62, 1.62,  0.05, 0.11, 2.0),   # 2: left hero long cloak tail
    (8,  0.67, 1.28, -0.03, 0.11, 2.9),   # 3: back-left panel
    (10, 0.63, 1.70,  0.02, 0.12, 3.8),   # 4: center-back longest hero tail
    (8,  0.68, 1.24,  0.04, 0.11, 4.7),   # 5: back-right panel
    (10, 0.61, 1.65, -0.05, 0.11, 5.5),   # 6: right hero long cloak tail
    (8,  0.71, 0.96, -0.03, 0.14, 0.8),   # 7: front-right medium tattered panel
]
assert sum(s[0] for s in STRIP_DEFS) == 72


def sample_cloak_surface(u, v):
    """
    Sample rest position of the unified gothic hood + heavy-folded mantle + robe.
    IMPORTANT: For v <= 0.055 (top crown dome), the hood is CLOSED over the top of
    the brow; the face arch opens cleanly BELOW the overhanging brow (v=0.055..0.28)!
    """
    # Face arch opens cleanly from brow (v=0.05) to collarbone V-notch (v=0.285)
    arch_t = clamp((v - 0.045) / 0.245, 0.0, 1.0)
    hood_open = smoothstep(0.035, 0.085, v) * (1.0 - smoothstep(0.22, 0.295, v))
    # Tall haunting gothic teardrop opening (widest across upper cheeks, narrowing to sharp sternum point)
    arch_shape = math.sin(arch_t * math.pi) ** 0.65 * (1.0 - 0.18 * arch_t)
    open_half = 0.56 * arch_shape * hood_open

    theta = open_half + u * (2.0 * math.pi - 2.0 * open_half)
    sin_t = math.sin(theta)
    cos_t = math.cos(theta)  # +1 front (-Y), -1 back (+Y)

    if v <= 0.28:
        hv = v / 0.28  # 0 crown -> 1 collarbone
        # Smooth gothic pointed-rounded hood crest (+0.88 down to +0.08)
        z = lerp(0.88, 0.08, hv ** 1.08)
        # Tapered gothic crown crest -> generous brow hood -> sloped mantle shoulders
        dome = math.sin((0.08 + 0.92 * (hv ** 0.72)) * math.pi * 0.86)
        shoulder_flare = smoothstep(0.58, 1.0, hv)
        rx = 0.028 + 0.184 * dome + 0.148 * (shoulder_flare ** 1.38)
        ry = 0.036 + 0.232 * dome + 0.058 * (shoulder_flare ** 1.32)

        # Smooth, CONTINUOUS brow overhang curving softly forward over hollow void
        front_hemi = max(0.0, cos_t) ** 1.25
        brow_proj = 0.064 * math.sin(hv * math.pi * 0.88) * front_hemi
        # Pointed gothic crown sweeps slightly back (+Y), brow projects gently forward (-Y)
        y_off = 0.17 * ((1.0 - hv) ** 1.55) - 0.115 * math.sin((hv ** 0.82) * math.pi * 0.88)

        # Heavy draped hood-side folds sweeping diagonally down from brow temples to clavicles!
        side_mask = abs(sin_t) ** 0.75
        cowl_drape = (
            0.026 * math.sin(theta * 5.0 - hv * 4.2 + 0.4)
            + 0.016 * math.cos(theta * 9.0 + hv * 2.8)
        ) * smoothstep(0.18, 0.95, hv) * (0.45 + 0.55 * side_mask)

        rx += cowl_drape
        ry += cowl_drape * 0.85 + brow_proj
    else:
        bv = (v - 0.28) / 0.72  # 0 collarbone -> 1 lower robe base (z=-1.42)
        z = lerp(0.08, -1.42, bv)

        # Sloped natural gothic shoulders -> slender draped torso -> rich billowing lower robe!
        sh_mantle = math.exp(-((bv - 0.04) / 0.14) ** 2)
        waist_cinch = math.exp(-((bv - 0.26) / 0.20) ** 2)
        rx = 0.285 + 0.095 * sh_mantle - 0.052 * waist_cinch + 0.34 * (bv ** 1.15)
        ry = 0.220 + 0.045 * sh_mantle - 0.028 * waist_cinch + 0.31 * (bv ** 1.15)

        # Graceful natural backward drift (+Y_b = -Z_g)
        y_off = -0.020 * (1.0 - bv) + 0.42 * (bv ** 1.48)

        # DRAMATIC HEAVY GOTHIC DRAPERY FOLDS (matching f10, f12, f23, f25!):
        # Deep asymmetric vertical-diagonal valleys cascading from hood/shoulders right down chest & skirt!
        fold_amp = 0.036 + 0.072 * smoothstep(0.0, 0.85, bv)
        # Diagonal V-drape folds sweeping inward from shoulders down across sternum!
        chest_v_phase = abs(sin_t) * 4.5 - bv * 4.2
        chest_drape = (
            0.026 * math.sin(chest_v_phase * 2.0)
            * max(0.0, cos_t)
            * math.exp(-((bv - 0.18) / 0.26) ** 2)
        )
        # Main longitudinal heavy cloak flutes (7 primary deep valleys + secondary ripples)
        flutes = (
            0.54 * math.sin(theta * 7.0 + bv * 1.45 + 0.30)
            + 0.30 * math.cos(theta * 11.0 - bv * 1.85 + 1.0)
            + 0.16 * math.sin(theta * 16.0 + bv * 1.15 - 0.5)
        )
        rx += flutes * fold_amp + chest_drape * 0.45
        ry += flutes * fold_amp * 0.92 + chest_drape * 1.20

    return Vector((rx * sin_t, y_off - ry * cos_t, z)), theta


def build_unified_cloth_garment():
    bm = bmesh.new()
    pin_layer = bm.verts.layers.float.new("pin_w")
    arm_layer = bm.verts.layers.float.new("arm_side")
    cloth_layer = bm.verts.layers.float.new("cloth_w")
    tatter_layer = bm.verts.layers.float.new("tatter_p")

    n_u = 72
    n_v_main = 38
    v_brow_start = 2   # row 0..1 are CLOSED over crown/brow; opening starts cleanly at row 2!
    v_hood_end = 11    # row 11 closes cleanly at sternum (~v=0.289)

    strip_ranges = []
    cur = 0
    for sdef in STRIP_DEFS:
        w = sdef[0]
        strip_ranges.append((cur, cur + w))
        cur += w

    # --- A. Main Hood + Mantle + Draped Robe Grid ---
    grid = []
    for iv in range(n_v_main + 1):
        v = iv / n_v_main
        row = []
        is_open_front = (v_brow_start <= iv <= v_hood_end)
        col_count = (n_u + 1) if is_open_front else n_u
        for iu in range(col_count):
            u = iu / n_u
            pos, theta = sample_cloak_surface(u, v)
            vert = bm.verts.new(pos)

            # Minimal strategic pinning -> hood holds gothic arch cleanly while shoulders, chest,
            # robe & strips drape with heavy real gravity folds!
            pin = 0.0
            if v <= 0.09:
                pin = 0.95
            elif v <= 0.26:
                edge_d = min(u, 1.0 - u)
                top_hold = (1.0 - smoothstep(0.06, 0.18, v)) * 0.85
                # Soft brow-arch hold so hood opening stays tall & deep without sagging flat
                arch_hold = math.exp(-((edge_d / 0.045) ** 2)) * (1.0 - smoothstep(0.14, 0.25, v)) * 0.58
                pin = max(top_hold, arch_hold)
            elif v <= 0.34:
                # Light yoke anchor around collar/top shoulders (0.28) so folds form freely on chest
                pin = (1.0 - smoothstep(0.25, 0.34, v)) * 0.28

            vert[pin_layer] = clamp(pin, 0.0, 1.0)
            vert[arm_layer] = 0.0
            vert[cloth_layer] = smoothstep(0.25, 1.0, v) * 0.62
            vert[tatter_layer] = 0.55 + 0.40 * math.sin(theta * 8.0 + 0.4)
            row.append(vert)
        grid.append(row)

    # Smooth rounded crown cap at row 0 (closed ring -> fan to rounded apex -> ZERO crown pinch!)
    top_ring = grid[0]
    top_center = sum((v.co for v in top_ring), Vector((0.0, 0.0, 0.0))) / len(top_ring)
    top_center.z += 0.025
    top_center.y += 0.012
    crown_apex = bm.verts.new(top_center)
    crown_apex[pin_layer] = 0.98
    crown_apex[arm_layer] = 0.0
    crown_apex[cloth_layer] = 0.0
    crown_apex[tatter_layer] = 0.5
    for iu in range(n_u):
        a = top_ring[iu]
        b = top_ring[(iu + 1) % n_u]
        bm.faces.new((crown_apex, a, b))

    # Build continuous tube faces down to minimum strip split row (lower than v2 so chest/thighs stay richly draped!)
    strip_slit_rows = [int(round(s[1] * n_v_main)) for s in STRIP_DEFS]
    max_continuous_row = min(strip_slit_rows)  # ~row 23 (z ~ -0.82)

    for iv in range(max_continuous_row):
        row0 = grid[iv]
        row1 = grid[iv + 1]
        open0 = (v_brow_start <= iv <= v_hood_end)
        open1 = (v_brow_start <= (iv + 1) <= v_hood_end)

        for iu in range(n_u):
            a = row0[iu]
            b = row0[iu + 1] if open0 else row0[(iu + 1) % n_u]
            c = row1[iu]
            d = row1[iu + 1] if open1 else row1[(iu + 1) % n_u]
            if a == b or c == d:
                continue
            bm.faces.new((a, c, d, b))

    # --- B. Smooth Inward Rolled Hood Cowl Return (folds strictly BACK into hood cavity -> zero floating visor!) ---
    # Extrude 2 inward rings cleanly along left (iu=0) and right (iu=n_u) edges of open rows v_brow_start..v_hood_end,
    # anchored seamlessly to row (v_brow_start-1)[0] at the brow apex and row (v_hood_end+1)[0] at sternum!
    for side_idx in (0, 1):
        edge_verts = [grid[v_brow_start - 1][0]]
        for iv in range(v_brow_start, v_hood_end + 1):
            edge_verts.append(grid[iv][0 if side_idx == 0 else n_u])
        edge_verts.append(grid[v_hood_end + 1][0])

        prev_ring = edge_verts
        for step in (1, 2):
            new_ring = []
            n_e = len(prev_ring)
            for idx, v_src in enumerate(prev_ring):
                if idx == 0 or idx == n_e - 1:
                    new_ring.append(v_src)
                    continue
                t_e = idx / (n_e - 1)
                taper = math.sin(t_e * math.pi) ** 0.78
                p = v_src.co.copy()
                in_x = -math.copysign(1.0, p.x if abs(p.x) > 1e-4 else (1.0 if side_idx == 0 else -1.0))
                # Roll smoothly INWARD (+X toward centerline & +Y BACK into dark hood cavity!)
                p.x += in_x * (0.016 if step == 1 else 0.012) * taper
                p.y += (0.036 if step == 1 else 0.052) * taper
                p.z -= 0.005 * step * taper
                nv = bm.verts.new(p)
                nv[pin_layer] = v_src[pin_layer] * (0.94 if step == 1 else 0.88)
                nv[arm_layer] = 0.0
                nv[cloth_layer] = 0.0
                nv[tatter_layer] = 0.5
                new_ring.append(nv)

            for idx in range(len(prev_ring) - 1):
                a, b = prev_ring[idx], prev_ring[idx + 1]
                c, d = new_ring[idx], new_ring[idx + 1]
                verts_f = [a, b, d, c] if side_idx == 0 else [a, c, d, b]
                uniq = []
                for vv in verts_f:
                    if vv not in uniq:
                        uniq.append(vv)
                if len(uniq) >= 3:
                    try:
                        bm.faces.new(uniq)
                    except ValueError:
                        pass
            prev_ring = new_ring

    # --- C. Eight Broad Sweeping Asymmetric Ragged Torn Strips (Starting Naturally Below Mid-Thigh!) ---
    for iv in range(max_continuous_row + 1, n_v_main + 1):
        for uv in grid[iv]:
            bm.verts.remove(uv)

    base_row = grid[max_continuous_row]
    v_base = max_continuous_row / n_v_main

    for si, (col_w, slit_v, drop_len, skew_rad, tip_w_frac, wphase) in enumerate(STRIP_DEFS):
        c0, _ = strip_ranges[si]
        top_verts = [base_row[(c0 + k) % n_u] for k in range(col_w + 1)]
        u_mid = (c0 + col_w * 0.5) / n_u
        theta_mid = u_mid * 2.0 * math.pi
        theta_span = (col_w / n_u) * 2.0 * math.pi

        n_strip_rows = 12
        strip_rows = [top_verts]

        p_top = [v.co.copy() for v in top_verts]
        top_center = sum(p_top, Vector((0.0, 0.0, 0.0))) / len(p_top)
        slit_local = clamp((slit_v - v_base) / 0.24, 0.05, 0.35)
        base_r_xy = math.hypot(top_center.x, top_center.y - 0.14)
        base_half_w = max(0.155, base_r_xy * theta_span * 0.53)

        for r in range(1, n_strip_rows + 1):
            ts = r / n_strip_rows

            # Broad flowing torn cloak panel tapering organically to a sharp ragged point
            tear_u = smoothstep(slit_local * 0.35, 1.0, ts)
            notch = 1.0 - 0.16 * math.exp(-((ts - 0.62) / 0.13) ** 2) * (1.0 if si % 2 == 0 else 0.55)
            w_scale = max(tip_w_frac, lerp(1.0, tip_w_frac, tear_u ** 1.22) * notch)

            z_cur = top_center.z - drop_len * (ts ** 1.03)
            rad_flare = 0.15 * ts + 0.05 * math.sin(ts * math.pi)
            # Cohesive trailing spectral sweep (+Y_b = -Z_g)
            y_sweep = (0.45 + 0.14 * (si % 2)) * (ts ** 1.42)
            curl_ang = theta_mid + skew_rad * ts + 0.03 * math.sin(ts * math.pi + wphase)

            rad_dir = Vector((math.sin(curl_ang), -math.cos(curl_ang), 0.0))
            tan_dir = Vector((math.cos(curl_ang), math.sin(curl_ang), 0.0))

            cx = rad_dir.x * (base_r_xy + rad_flare)
            cy = 0.14 + rad_dir.y * (base_r_xy + rad_flare) + y_sweep
            billow = math.sin(ts * math.pi * 1.15 + wphase) * 0.032 * ts

            cur_row = []
            for k in range(col_w + 1):
                s_across = (k / col_w) * 2.0 - 1.0
                blend0 = smoothstep(0.0, 0.20, ts)
                # Deep central pleat crest running continuously down each torn panel!
                panel_fold = math.cos(s_across * math.pi * 0.92) * 0.048 * (1.0 - ts * 0.50)
                # Oblique jagged torn dagger tip
                oblique_z = (s_across * (0.11 if si % 2 == 0 else -0.09) + abs(s_across) * 0.07) * (ts ** 1.28)

                p_strip = Vector((
                    cx + tan_dir.x * (s_across * base_half_w * w_scale) + rad_dir.x * (billow + panel_fold),
                    cy + tan_dir.y * (s_across * base_half_w * w_scale) + rad_dir.y * (billow + panel_fold),
                    z_cur + oblique_z
                ))
                p_top_proj = p_top[k].copy()
                p_top_proj.z = z_cur
                p_final = p_top_proj.lerp(p_strip, blend0)

                nv = bm.verts.new(p_final)
                nv[pin_layer] = 0.0
                nv[arm_layer] = 0.0
                nv[cloth_layer] = clamp(lerp(0.45, 1.0, ts), 0.0, 1.0)
                core_w = 1.0 - abs(s_across) * 0.55
                tip_fray = 1.0 - smoothstep(0.75, 1.0, ts) * 0.50
                nv[tatter_layer] = clamp(0.34 + 0.64 * core_w * tip_fray, 0.24, 0.98)
                cur_row.append(nv)
            strip_rows.append(cur_row)

        for r in range(n_strip_rows):
            r0 = strip_rows[r]
            r1 = strip_rows[r + 1]
            for k in range(col_w):
                bm.faces.new((r0[k], r1[k], r1[k + 1], r0[k + 1]))

    # --- D. Two Soft Pleated Gothic Bell Sleeves (Seamless Sloped Shoulders + Ragged Scalloped Bell Cuffs!) ---
    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    # Armhole placed cleanly on sloped side-shoulders (rows 13..18, 5x5 patch -> 20-vert smooth sleeve loop!)
    r_top, r_bot = 13, 18
    armhole_specs = [
        (+1.0, 14, 19),  # Left arm (+X)
        (-1.0, 53, 58),  # Right arm (-X)
    ]
    cuff_loop_by_side = {}
    arm_p0_by_side = {}
    shoulder_ring_verts = []

    for side, c_start, c_end in armhole_specs:
        patch_faces = []
        for iv in range(r_top, r_bot):
            for iu in range(c_start, c_end):
                v00 = grid[iv][iu % n_u]
                v10 = grid[iv + 1][iu % n_u]
                v11 = grid[iv + 1][(iu + 1) % n_u]
                v01 = grid[iv][(iu + 1) % n_u]
                f = bm.faces.get((v00, v10, v11, v01))
                if f is not None:
                    patch_faces.append(f)

        loop_verts = []
        for iu in range(c_start, c_end):
            loop_verts.append(grid[r_top][iu % n_u])
        for iv in range(r_top, r_bot):
            loop_verts.append(grid[iv][c_end % n_u])
        for iu in range(c_end, c_start, -1):
            loop_verts.append(grid[r_bot][iu % n_u])
        for iv in range(r_bot, r_top, -1):
            loop_verts.append(grid[iv][c_start % n_u])

        interior_verts = []
        for iv in range(r_top + 1, r_bot):
            for iu in range(c_start + 1, c_end):
                interior_verts.append(grid[iv][iu % n_u])
        for f in patch_faces:
            bm.faces.remove(f)
        for ivert in interior_verts:
            bm.verts.remove(ivert)

        # Anchor arm spine EXACTLY at armhole centroid -> ZERO upward shoulder bump or step!
        loop_center = sum((v.co for v in loop_verts), Vector((0.0, 0.0, 0.0))) / len(loop_verts)
        arm_p0_by_side[side] = loop_center.copy()
        p0, tan0, up0, _ = eval_arm_frame(side, 0.0, loop_center)
        fwd0 = up0.cross(tan0).normalized()

        loop_angles = []
        for v in loop_verts:
            d = v.co - loop_center
            ang = math.atan2(d.dot(up0), d.dot(fwd0))
            loop_angles.append(ang)
            # Soft oval rounding of armhole loop for organic shoulder drape
            oval_co = loop_center + fwd0 * (math.cos(ang) * 0.132) + up0 * (math.sin(ang) * 0.155)
            v.co = v.co.lerp(oval_co, 0.50)

        root_offsets = [v.co - loop_center for v in loop_verts]
        shoulder_ring_verts.extend(loop_verts)

        n_arm_steps = 18
        sleeve_rings = [loop_verts]

        for step in range(1, n_arm_steps + 1):
            t = step / n_arm_steps
            p, tan, up, _ = eval_arm_frame(side, t, loop_center)
            fwd = up.cross(tan).normalized()
            blend = smoothstep(0.0, 0.34, t)

            ring = []
            for idx, phi in enumerate(loop_angles):
                cos_p = math.cos(phi)
                sin_p = math.sin(phi)  # +1 top of arm, -1 underside bell drape

                # Soft, organically pleated round-bell sleeve (flared gothic cloth, NEVER boxy!)
                upper_r = lerp(0.122, 0.092, smoothstep(0.0, 0.62, t)) + 0.042 * smoothstep(0.50, 1.0, t)
                under_mask = max(0.0, -sin_p) ** 1.45
                # Graceful soft bell drape underneath forearm (~0.24 m below wrist)
                bell_hang = (0.02 + 0.24 * (t ** 1.28)) * under_mask
                # Soft fluted cuff opening around wrist with organic fabric ripples
                bell_widen = 0.062 * (t ** 1.42) * (0.45 + 0.55 * under_mask)
                ruffle = 1.0 + 0.16 * math.sin(phi * 5.0 + t * 2.6 + side * 0.8) * (t ** 0.85) + 0.08 * math.cos(phi * 8.0 - t * 3.0) * (t ** 1.2)
                elbow_crease = 0.018 * math.exp(-((t - 0.46) / 0.16) ** 2) * math.sin(t * 26.0 + phi * 2.0)

                # Scalloped ragged tattered bell-cuff rim
                ragged_hem = (
                    -0.062 * sin_p
                    + 0.052 * under_mask
                    + 0.038 * math.sin(phi * 4.0 + side * 1.1) * (0.4 + 0.6 * under_mask)
                    + 0.020 * math.cos(phi * 7.0)
                ) * smoothstep(0.55, 1.0, t)

                r_h = (upper_r + bell_widen) * ruffle
                r_v = (upper_r + 0.018 * (t ** 1.5)) * ruffle

                p_target = (
                    p
                    + tan * ragged_hem
                    + fwd * (cos_p * r_h)
                    + up * (sin_p * r_v + elbow_crease)
                    - Vector((0.0, 0.0, bell_hang))
                )
                p_root_shift = p + root_offsets[idx]
                pos = p_root_shift.lerp(p_target, blend)

                nv = bm.verts.new(pos)
                # Pin lightly along upper forearm ridge ONLY up to t=0.82 so the bell cuff itself
                # collapses naturally into soft draped fabric around the bony wrist (zero boxy corner!)
                top_strip = smoothstep(0.55, 0.94, sin_p)
                cuff_release = 1.0 - smoothstep(0.76, 0.96, t) * 0.65
                pin_arm = top_strip * lerp(0.50, 0.60, t) * cuff_release

                nv[pin_layer] = clamp(pin_arm, 0.0, 1.0)
                nv[arm_layer] = side * smoothstep(0.08, 0.28, t)
                nv[cloth_layer] = clamp(0.14 + bell_hang * 1.35, 0.0, 0.46)
                nv[tatter_layer] = 0.62 + 0.30 * math.sin(phi * 4.0 + side)
                ring.append(nv)
            sleeve_rings.append(ring)

        # Soft inward-tucked cuff return (hollow dark sleeve mouth!)
        cuff_outer = sleeve_rings[-1]
        cuff_loop_by_side[side] = cuff_outer
        _, tan_w, up_w, _ = eval_arm_frame(side, 1.0, loop_center)
        fwd_w = up_w.cross(tan_w).normalized()
        cuff_inner = []
        for idx, v_out in enumerate(cuff_outer):
            phi = loop_angles[idx]
            p_in = v_out.co - tan_w * 0.032 - fwd_w * (math.cos(phi) * 0.012) - up_w * (math.sin(phi) * 0.010)
            nv = bm.verts.new(p_in)
            nv[pin_layer] = v_out[pin_layer] * 0.88
            nv[arm_layer] = side
            nv[cloth_layer] = v_out[cloth_layer]
            nv[tatter_layer] = v_out[tatter_layer]
            cuff_inner.append(nv)
        sleeve_rings.append(cuff_inner)

        n_loop = len(loop_verts)
        test_a = sleeve_rings[0][0].co
        test_b = sleeve_rings[0][1].co
        test_c = sleeve_rings[1][0].co
        test_n = (test_b - test_a).cross(test_c - test_a)
        rad_out = (test_a - loop_center)
        flip_sleeve = test_n.dot(rad_out) < 0.0

        for r in range(len(sleeve_rings) - 1):
            r0 = sleeve_rings[r]
            r1 = sleeve_rings[r + 1]
            for k in range(n_loop):
                kn = (k + 1) % n_loop
                if flip_sleeve:
                    bm.faces.new((r0[k], r1[k], r1[kn], r0[kn]))
                else:
                    bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))

    # Smooth shoulder junction ring + 2 neighbor rings -> completely seamless sloped mantle-to-sleeve flow!
    smooth_set = set(shoulder_ring_verts)
    for _ in range(2):
        for v in list(smooth_set):
            for e in v.link_edges:
                smooth_set.add(e.other_vert(v))
    bmesh.ops.smooth_vert(bm, verts=list(smooth_set), factor=0.50, use_axis_x=True, use_axis_y=True, use_axis_z=True)

    bmesh.ops.dissolve_degenerate(bm, dist=1e-5, edges=bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    back_dot = 0.0
    back_cnt = 0
    for f in bm.faces:
        c = f.calc_center_median()
        if c.y > 0.16 and -1.0 < c.z < -0.1 and abs(c.x) < 0.16:
            back_dot += f.normal.y
            back_cnt += 1
    if back_cnt > 0 and back_dot < 0.0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("WraithClothMesh")
    bm.to_mesh(mesh)

    bm.verts.ensure_lookup_table()
    n_v = len(bm.verts)
    pin_weights = [bm.verts[i][pin_layer] for i in range(n_v)]
    arm_sides = [bm.verts[i][arm_layer] for i in range(n_v)]
    cloth_ws = [bm.verts[i][cloth_layer] for i in range(n_v)]
    tatter_ps = [bm.verts[i][tatter_layer] for i in range(n_v)]
    cuff_indices = {side: [v.index for v in cuff_loop_by_side[side]] for side in (-1.0, 1.0)}
    bm.free()

    obj = bpy.data.objects.new("WraithCloth", mesh)
    bpy.context.collection.objects.link(obj)

    vg_pin = obj.vertex_groups.new(name="Pin")
    for vi, w in enumerate(pin_weights):
        if w > 0.001:
            vg_pin.add([vi], w, "REPLACE")

    for name, arr in [
        ("w_arm_side", arm_sides),
        ("w_cloth_w", cloth_ws),
        ("w_tatter_p", tatter_ps),
    ]:
        attr = mesh.attributes.new(name=name, type="FLOAT", domain="POINT")
        attr.data.foreach_set("value", arr)

    print(f"[wraith] base cloth garment: {len(mesh.vertices)} verts, {len(mesh.polygons)} polys")
    return obj, cuff_indices, arm_p0_by_side


# ---------------------------------------------------------------------------
# 3. Bake Real Heavy-Cloth Drapery Simulation
# ---------------------------------------------------------------------------
def simulate_and_bake_cloth(cloth_obj, collider_obj):
    scene = bpy.context.scene
    scene.frame_start = 1
    scene.frame_end = CLOTH_SIM_FRAME + 2
    scene.gravity = (0.0, 0.0, -7.2)

    bpy.ops.object.effector_add(type="WIND", location=(0.0, -2.0, -0.9))
    wind = bpy.context.active_object
    wind.name = "SpectralWind"
    wind.rotation_euler = (math.radians(-84.0), math.radians(4.0), math.radians(6.0))
    wind.field.strength = 20.0
    wind.field.noise = 0.90
    wind.field.flow = 0.30

    bpy.ops.object.effector_add(type="TURBULENCE", location=(0.15, 0.4, -1.1))
    turb = bpy.context.active_object
    turb.name = "SpectralTurbulence"
    turb.field.strength = 3.0
    turb.field.size = 1.15
    turb.field.flow = 0.40

    cloth_mod = cloth_obj.modifiers.new(name="Cloth", type="CLOTH")
    cs = cloth_mod.settings
    cs.quality = 7
    cs.mass = 0.44
    cs.air_damping = 2.2
    cs.tension_stiffness = 16.0
    cs.compression_stiffness = 12.0
    cs.shear_stiffness = 5.5
    cs.bending_stiffness = 0.48
    cs.tension_damping = 5.0
    cs.compression_damping = 5.0
    cs.shear_damping = 5.0
    cs.bending_damping = 0.60
    cs.vertex_group_mass = "Pin"
    cs.pin_stiffness = 1.5

    col = cloth_mod.collision_settings
    col.use_collision = True
    col.distance_min = 0.012
    col.use_self_collision = True
    col.self_distance_min = 0.008
    col.self_friction = 3.5

    for f in range(1, CLOTH_SIM_FRAME + 1):
        scene.frame_set(f)

    depsgraph = bpy.context.evaluated_depsgraph_get()
    eval_obj = cloth_obj.evaluated_get(depsgraph)
    baked_mesh = bpy.data.meshes.new_from_object(
        eval_obj, preserve_all_data_layers=True, depsgraph=depsgraph
    )

    baked_obj = bpy.data.objects.new("WraithBakedCloth", baked_mesh)
    bpy.context.collection.objects.link(baked_obj)

    for o in (cloth_obj, collider_obj, wind, turb):
        bpy.data.objects.remove(o, do_unlink=True)

    # Single gentle smooth pass to keep deep folds crisp & silky
    bpy.context.view_layer.objects.active = baked_obj
    baked_obj.select_set(True)
    sm = baked_obj.modifiers.new(name="GentleSmooth", type="SMOOTH")
    sm.factor = 0.28
    sm.iterations = 1
    bpy.ops.object.modifier_apply(modifier=sm.name)

    print(f"[wraith] baked cloth at frame {CLOTH_SIM_FRAME}: {len(baked_obj.data.vertices)} verts, {len(baked_obj.data.polygons)} polys")
    return baked_obj


# ---------------------------------------------------------------------------
# 4. Deep Recessed Pitch-Black Inner Hood Void (partId = 1.0)
# ---------------------------------------------------------------------------
def build_inner_hood_void(baked_cloth_obj):
    mesh = baked_cloth_obj.data
    hood_verts = [v.co for v in mesh.vertices if v.co.z > 0.14 and abs(v.co.x) < 0.28]
    max_z = max(v.z for v in hood_verts) if hood_verts else 0.84
    min_y_front = min(v.y for v in hood_verts) if hood_verts else -0.24
    max_y_back = max(v.y for v in hood_verts) if hood_verts else 0.26

    bm = bmesh.new()
    n_rings = 14
    n_segs = 20

    z_top = max_z - 0.10
    z_bot = 0.04
    y_center = lerp(min_y_front + 0.15, max_y_back - 0.10, 0.46)

    rings = []
    for i in range(1, n_rings):
        v = i / n_rings
        phi = v * math.pi
        sin_p = math.sin(phi)
        cos_p = math.cos(phi)
        z = lerp(z_bot, z_top, 0.5 * (1.0 + cos_p))
        taper = 0.82 + 0.22 * math.sin(phi)
        rx = 0.132 * sin_p * taper
        ry = 0.150 * sin_p * taper
        y_shift = 0.045 * ((1.0 - v) ** 1.4)

        ring = []
        for j in range(n_segs):
            th = (j / n_segs) * 2.0 * math.pi
            ring.append(bm.verts.new(Vector((math.sin(th) * rx, y_center + y_shift - math.cos(th) * ry, z))))
        rings.append(ring)

    v_top = bm.verts.new(Vector((0.0, y_center + 0.045, z_top)))
    v_bot = bm.verts.new(Vector((0.0, y_center, z_bot)))

    for j in range(n_segs):
        jn = (j + 1) % n_segs
        bm.faces.new((v_top, rings[0][j], rings[0][jn]))
    for i in range(len(rings) - 1):
        for j in range(n_segs):
            jn = (j + 1) % n_segs
            bm.faces.new((rings[i][j], rings[i + 1][j], rings[i + 1][jn], rings[i][jn]))
    for j in range(n_segs):
        jn = (j + 1) % n_segs
        bm.faces.new((rings[-1][j], v_bot, rings[-1][jn]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


# ---------------------------------------------------------------------------
# 5. Expressive Thin Bony Clawed Wraith Hands (partId = 2.0)
#    Clearly protruding out of dark pleated bell cuffs with splayed hooked claws!
# ---------------------------------------------------------------------------
def append_loft_tube(bm, rings_pts, cap_start=False, cap_end=False):
    rings = [[bm.verts.new(p) for p in r] for r in rings_pts]
    n_s = len(rings[0])
    for i in range(len(rings) - 1):
        for j in range(n_s):
            jn = (j + 1) % n_s
            bm.faces.new((rings[i][j], rings[i][jn], rings[i + 1][jn], rings[i + 1][j]))
    if cap_start:
        c0 = sum((v.co for v in rings[0]), Vector((0.0, 0.0, 0.0))) / n_s
        vc = bm.verts.new(c0)
        for j in range(n_s):
            jn = (j + 1) % n_s
            bm.faces.new((vc, rings[0][jn], rings[0][j]))
    if cap_end:
        c1 = sum((v.co for v in rings[-1]), Vector((0.0, 0.0, 0.0))) / n_s
        vc = bm.verts.new(c1)
        for j in range(n_s):
            jn = (j + 1) % n_s
            bm.faces.new((vc, rings[-1][j], rings[-1][jn]))


def build_bony_hands_bmesh(baked_cloth_obj, cuff_indices, arm_p0_by_side):
    bm = bmesh.new()
    side_layer = bm.verts.layers.float.new("hand_side")
    tatter_layer = bm.verts.layers.float.new("hand_phase")

    mesh = baked_cloth_obj.data

    for side in (-1.0, 1.0):
        c_idx = cuff_indices[side]
        c_pts = [mesh.vertices[i].co.copy() for i in c_idx]
        c_sorted_z = sorted(c_pts, key=lambda p: p.z, reverse=True)
        top_pts = c_sorted_z[: max(4, len(c_sorted_z) // 2)]
        cuff_top_avg = sum(top_pts, Vector((0.0, 0.0, 0.0))) / len(top_pts)

        _, tan, _, _ = eval_arm_frame(side, 1.0, arm_p0_by_side[side])
        # Expressive spectral reaching pose: forward, gently outward & angled downward toward victim!
        hand_fwd = (tan + Vector((side * 0.14, -0.22, -0.30))).normalized()
        hand_up = Vector((0.0, 0.0, 1.0))
        hand_lat = hand_fwd.cross(hand_up).normalized()
        if hand_lat.x * side < 0.0:
            hand_lat = -hand_lat
        hand_up = hand_lat.cross(hand_fwd).normalized()
        if hand_up.z < 0.0:
            hand_up = -hand_up

        # Natural claw-grasp pronation so fingers fan visibly in 3/4 & front camera views!
        twist = side * 0.42
        ct, st = math.cos(twist), math.sin(twist)
        h_lat = hand_lat * ct + hand_up * st
        h_up = -hand_lat * st + hand_up * ct

        # Seat wrist right inside the cuff opening so entire bony palm & 5 splayed claws emerge clearly!
        wrist_pos = cuff_top_avg - Vector((0.0, 0.0, 0.068)) + hand_fwd * 0.025

        v_start = len(bm.verts)

        # Thin bony forearm stub reaching 0.18 m back into sleeve + gaunt metacarpal palm
        palm_segs = 10
        palm_stations = [
            (-0.18, 0.026, 0.021,  0.000),
            (-0.07, 0.023, 0.018,  0.000),
            ( 0.00, 0.029, 0.018,  0.002),
            ( 0.05, 0.042, 0.018,  0.004),
            ( 0.10, 0.052, 0.017,  0.003),
            ( 0.12, 0.044, 0.012, -0.005),
        ]
        palm_rings = []
        for along, rw, rh, zoff in palm_stations:
            center = wrist_pos + hand_fwd * along + h_up * zoff
            ring = []
            for j in range(palm_segs):
                a = (j / palm_segs) * 2.0 * math.pi
                ridge = 1.0 + 0.12 * math.cos(a * 4.0) * max(0.0, math.sin(a)) * smoothstep(0.0, 0.09, along)
                pt = center + h_lat * (math.cos(a) * rw) + h_up * (math.sin(a) * rh * ridge)
                ring.append(pt)
            palm_rings.append(ring)
        append_loft_tube(bm, palm_rings, cap_start=True, cap_end=True)

        # 5 long, widely splayed, clawed skeletal fingers (clearly readable at arena camera distance!)
        finger_specs = [
            # (root_along, root_lat, root_up, splay_lat, length, curl_down, base_r)
            (0.052, -0.041, -0.010, -0.58, 0.135, 0.45, 0.0130),  # Thumb
            (0.108, -0.032,  0.002, -0.26, 0.200, 0.62, 0.0122),  # Index
            (0.114, -0.006,  0.006, -0.02, 0.220, 0.68, 0.0125),  # Middle
            (0.108,  0.018,  0.002,  0.18, 0.202, 0.70, 0.0118),  # Ring
            (0.096,  0.040, -0.005,  0.42, 0.165, 0.62, 0.0105),  # Pinky
        ]

        f_segs = 8
        f_steps = 8
        for ra, rl, ru, splay, flen, curl, br in finger_specs:
            f_root = wrist_pos + hand_fwd * ra + h_lat * rl + h_up * ru
            f_dir0 = (hand_fwd + h_lat * splay + h_up * 0.10).normalized()
            f_rings = []

            pos_cur = f_root.copy()
            for s in range(f_steps + 1):
                tf = s / f_steps
                ang_down = curl * (tf ** 1.32) * 1.25
                dir_s = (f_dir0 * math.cos(ang_down) - h_up * math.sin(ang_down)).normalized()
                if s > 0:
                    pos_cur = pos_cur + dir_s * (flen / f_steps)

                fl_lat = dir_s.cross(h_up)
                if fl_lat.length < 1e-4:
                    fl_lat = h_lat
                else:
                    fl_lat.normalize()
                fl_up = fl_lat.cross(dir_s).normalized()

                knuckle = (
                    0.26 * math.exp(-((tf - 0.33) / 0.07) ** 2)
                    + 0.22 * math.exp(-((tf - 0.66) / 0.065) ** 2)
                )
                r_f = max(0.0022, br * ((1.0 - 0.80 * (tf ** 1.15)) + knuckle * 0.50))

                ring = []
                for j in range(f_segs):
                    a = (j / f_segs) * 2.0 * math.pi
                    ring.append(pos_cur + fl_lat * (math.cos(a) * r_f) + fl_up * (math.sin(a) * r_f * 0.92))
                f_rings.append(ring)

            append_loft_tube(bm, f_rings, cap_start=True, cap_end=True)

        bm.verts.ensure_lookup_table()
        for vi in range(v_start, len(bm.verts)):
            bm.verts[vi][side_layer] = side
            bm.verts[vi][tatter_layer] = 0.5

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


# ---------------------------------------------------------------------------
# 6. Assemble Final Unified Mesh, Clean Deform Layer, Assign WraithMeta & UVs
# ---------------------------------------------------------------------------
def assemble_final_wraith(baked_cloth_obj, void_bm, hands_bm):
    cloth_mesh = baked_cloth_obj.data

    n_c = len(cloth_mesh.vertices)
    c_arm = [0.0] * n_c
    c_cw = [0.0] * n_c
    c_tp = [0.5] * n_c
    if "w_arm_side" in cloth_mesh.attributes:
        cloth_mesh.attributes["w_arm_side"].data.foreach_get("value", c_arm)
    if "w_cloth_w" in cloth_mesh.attributes:
        cloth_mesh.attributes["w_cloth_w"].data.foreach_get("value", c_cw)
    if "w_tatter_p" in cloth_mesh.attributes:
        cloth_mesh.attributes["w_tatter_p"].data.foreach_get("value", c_tp)

    bm = bmesh.new()
    bm.from_mesh(cloth_mesh)
    # Remove inherited Pin deform layer so final mesh has zero invalid deform group warnings!
    if bm.verts.layers.deform.active is not None:
        bm.verts.layers.deform.remove(bm.verts.layers.deform.active)
    bm.verts.ensure_lookup_table()

    part_l = bm.verts.layers.float.new("m_part")
    cw_l = bm.verts.layers.float.new("m_cw")
    tp_l = bm.verts.layers.float.new("m_tp")
    side_l = bm.verts.layers.float.new("m_side")

    z_min_cloth = min(v.co.z for v in bm.verts)
    for i, v in enumerate(bm.verts):
        v[part_l] = 0.0
        arm_s = c_arm[i]
        v[side_l] = arm_s
        v[tp_l] = clamp(c_tp[i], 0.0, 1.0)
        if abs(arm_s) > 0.25:
            v[cw_l] = clamp(c_cw[i], 0.0, 0.48)
        else:
            z_cw = smoothstep(0.14, z_min_cloth + 0.06, v.co.z)
            v[cw_l] = clamp(max(z_cw, c_cw[i] * 0.55), 0.0, 1.0)

    bmesh.ops.triangulate(bm, faces=bm.faces, quad_method="BEAUTY", ngon_method="BEAUTY")
    bmesh.ops.dissolve_degenerate(bm, dist=1e-5, edges=bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    # Verify strictly outward normals on outer cloth back & sleeves
    back_y_sum = 0.0
    back_y_cnt = 0
    for f in bm.faces:
        c = f.calc_center_median()
        if c.y > 0.16 and -1.2 < c.z < -0.05 and abs(c.x) < 0.16:
            back_y_sum += f.normal.y
            back_y_cnt += 1
    if back_cnt := back_y_cnt:
        if back_y_sum < 0.0:
            bmesh.ops.reverse_faces(bm, faces=bm.faces)
            print("[wraith] flipped baked outer cloth normals -> outward")

    cloth_tri_count = len(bm.faces)

    # Append Inner Hood Void (partId = 1.0)
    bmesh.ops.triangulate(void_bm, faces=void_bm.faces, quad_method="BEAUTY", ngon_method="BEAUTY")
    void_vmap = {}
    for v in void_bm.verts:
        nv = bm.verts.new(v.co)
        nv[part_l] = 1.0
        nv[cw_l] = 0.0
        nv[tp_l] = 0.0
        nv[side_l] = 0.0
        void_vmap[v] = nv
    void_tri_count = 0
    for f in void_bm.faces:
        try:
            bm.faces.new([void_vmap[v] for v in f.verts])
            void_tri_count += 1
        except ValueError:
            pass
    void_bm.free()

    # Append Bony Clawed Hands (partId = 2.0)
    bmesh.ops.triangulate(hands_bm, faces=hands_bm.faces, quad_method="BEAUTY", ngon_method="BEAUTY")
    h_side_l = hands_bm.verts.layers.float.get("hand_side")
    h_phase_l = hands_bm.verts.layers.float.get("hand_phase")
    hand_vmap = {}
    for v in hands_bm.verts:
        nv = bm.verts.new(v.co)
        nv[part_l] = 2.0
        nv[cw_l] = 0.14
        nv[tp_l] = v[h_phase_l] if h_phase_l else 0.5
        nv[side_l] = v[h_side_l] if h_side_l else (1.0 if v.co.x >= 0.0 else -1.0)
        hand_vmap[v] = nv
    hand_tri_count = 0
    for f in hands_bm.faces:
        try:
            bm.faces.new([hand_vmap[v] for v in f.verts])
            hand_tri_count += 1
        except ValueError:
            pass
    hands_bm.free()

    loose_vs = [v for v in bm.verts if not v.link_faces]
    for lv in loose_vs:
        bm.verts.remove(lv)

    bpy.data.objects.remove(baked_cloth_obj, do_unlink=True)

    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    final_mesh = bpy.data.meshes.new("BansheeWraithMesh")
    bm.to_mesh(final_mesh)

    n_verts = len(bm.verts)
    rgba_flat = [0.0] * (n_verts * 4)
    vert_uvs = [(0.0, 0.0)] * n_verts
    part_vert_counts = {0: 0, 1: 0, 2: 0}

    zs_all = [v.co.z for v in bm.verts]
    z_hi, z_lo = max(zs_all), min(zs_all)
    z_span = max(1e-4, z_hi - z_lo)

    for i, v in enumerate(bm.verts):
        pid = int(round(v[part_l]))
        part_vert_counts[pid] = part_vert_counts.get(pid, 0) + 1

        rgba_flat[i * 4 + 0] = clamp(pid / 2.0, 0.0, 1.0)
        rgba_flat[i * 4 + 1] = clamp(v[cw_l], 0.0, 1.0)
        rgba_flat[i * 4 + 2] = clamp(v[tp_l], 0.0, 1.0)
        rgba_flat[i * 4 + 3] = clamp((v[side_l] + 1.0) * 0.5, 0.0, 1.0)

        th = math.atan2(v.co.x, -v.co.y)
        u = (th / (2.0 * math.pi)) % 1.0
        vv = clamp((z_hi - v.co.z) / z_span, 0.0, 1.0)
        vert_uvs[i] = (u, vv)

    bm.free()

    for attr_name in list(final_mesh.attributes.keys()):
        if attr_name.startswith("w_") or attr_name.startswith("m_"):
            final_mesh.attributes.remove(final_mesh.attributes[attr_name])

    was_invalid = final_mesh.validate(verbose=True, clean_customdata=False)
    print(f"[wraith] mesh.validate() fixed issues: {was_invalid}")

    while len(final_mesh.color_attributes) > 0:
        final_mesh.color_attributes.remove(final_mesh.color_attributes[0])
    col_attr = final_mesh.color_attributes.new(name="WraithMeta", type="FLOAT_COLOR", domain="POINT")
    col_attr.data.foreach_set("color", rgba_flat)
    final_mesh.color_attributes.active_color = col_attr
    final_mesh.color_attributes.render_color_index = 0

    while len(final_mesh.uv_layers) > 0:
        final_mesh.uv_layers.remove(final_mesh.uv_layers[0])
    uv_layer = final_mesh.uv_layers.new(name="UVMap")
    final_mesh.uv_layers.active = uv_layer
    uv_data = uv_layer.data
    for poly in final_mesh.polygons:
        for li in poly.loop_indices:
            vi = final_mesh.loops[li].vertex_index
            uv_data[li].uv = vert_uvs[vi]

    final_mesh.polygons.foreach_set("use_smooth", [True] * len(final_mesh.polygons))
    final_mesh.update()

    final_obj = bpy.data.objects.new("BansheeWraith", final_mesh)
    bpy.context.collection.objects.link(final_obj)
    final_obj.location = (0.0, 0.0, 0.0)
    final_obj.rotation_euler = (0.0, 0.0, 0.0)
    final_obj.scale = (1.0, 1.0, 1.0)

    xs = [v.co.x for v in final_mesh.vertices]
    ys = [v.co.y for v in final_mesh.vertices]
    zs = [v.co.z for v in final_mesh.vertices]
    total_tris = len(final_mesh.polygons)

    print(
        f"[wraith] FINAL MESH: {len(final_mesh.vertices)} verts, {total_tris} tris "
        f"(cloth={cloth_tri_count}, void={void_tri_count}, hands={hand_tri_count})"
    )
    print(f"[wraith] part verts: {part_vert_counts}")
    print(
        f"[wraith] Three.js bounds (Y-up, +Z fwd): X=[{min(xs):.3f}, {max(xs):.3f}] "
        f"Y=[{min(zs):.3f}, {max(zs):.3f}] Z=[{-max(ys):.3f}, {-min(ys):.3f}]"
    )
    return final_obj


# ---------------------------------------------------------------------------
# 7. Export GLB
# ---------------------------------------------------------------------------
def export_wraith_glb(obj):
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
    print(f"[wraith] exported GLB -> {GLB_OUT} ({size_kb:.1f} KB)")


# ---------------------------------------------------------------------------
# 8. Preview Render (3/4 Front Hero + Side Diagnostic)
# ---------------------------------------------------------------------------
def setup_preview_material(obj):
    mat = bpy.data.materials.new(name="WraithPreviewMat")
    mat.use_backface_culling = False
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.80
    bsdf.inputs["Specular IOR Level"].default_value = 0.22

    attr = nt.nodes.new("ShaderNodeAttribute")
    attr.attribute_name = "WraithMeta"
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(attr.outputs["Color"], sep.inputs["Color"])

    ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
    ao.samples = 16
    ao.inputs["Distance"].default_value = 0.35

    cloth_mix = nt.nodes.new("ShaderNodeMix")
    cloth_mix.data_type = "RGBA"
    cloth_mix.inputs["A"].default_value = (0.035, 0.068, 0.088, 1.0)
    cloth_mix.inputs["B"].default_value = (0.32, 0.46, 0.51, 1.0)
    nt.links.new(ao.outputs["AO"], cloth_mix.inputs["Factor"])

    hem_ramp = nt.nodes.new("ShaderNodeMapRange")
    hem_ramp.inputs["From Min"].default_value = 0.56
    hem_ramp.inputs["From Max"].default_value = 0.96
    nt.links.new(sep.outputs["Green"], hem_ramp.inputs["Value"])

    violet_mix = nt.nodes.new("ShaderNodeMix")
    violet_mix.data_type = "RGBA"
    violet_mix.inputs["B"].default_value = (0.14, 0.03, 0.28, 1.0)
    nt.links.new(hem_ramp.outputs["Result"], violet_mix.inputs["Factor"])
    nt.links.new(cloth_mix.outputs["Result"], violet_mix.inputs["A"])

    hand_gt = nt.nodes.new("ShaderNodeMath")
    hand_gt.operation = "GREATER_THAN"
    hand_gt.inputs[1].default_value = 0.75
    nt.links.new(sep.outputs["Red"], hand_gt.inputs[0])

    hand_mix = nt.nodes.new("ShaderNodeMix")
    hand_mix.data_type = "RGBA"
    hand_mix.inputs["B"].default_value = (0.44, 0.62, 0.65, 1.0)
    nt.links.new(hand_gt.outputs["Value"], hand_mix.inputs["Factor"])
    nt.links.new(violet_mix.outputs["Result"], hand_mix.inputs["A"])

    void_lo = nt.nodes.new("ShaderNodeMath")
    void_lo.operation = "GREATER_THAN"
    void_lo.inputs[1].default_value = 0.25
    nt.links.new(sep.outputs["Red"], void_lo.inputs[0])

    void_hi = nt.nodes.new("ShaderNodeMath")
    void_hi.operation = "LESS_THAN"
    void_hi.inputs[1].default_value = 0.75
    nt.links.new(sep.outputs["Red"], void_hi.inputs[0])

    is_void = nt.nodes.new("ShaderNodeMath")
    is_void.operation = "MULTIPLY"
    nt.links.new(void_lo.outputs["Value"], is_void.inputs[0])
    nt.links.new(void_hi.outputs["Value"], is_void.inputs[1])

    geom = nt.nodes.new("ShaderNodeNewGeometry")
    bf_mix = nt.nodes.new("ShaderNodeMix")
    bf_mix.data_type = "RGBA"
    bf_mix.inputs["B"].default_value = (0.014, 0.014, 0.032, 1.0)
    nt.links.new(geom.outputs["Backfacing"], bf_mix.inputs["Factor"])
    nt.links.new(hand_mix.outputs["Result"], bf_mix.inputs["A"])

    final_col = nt.nodes.new("ShaderNodeMix")
    final_col.data_type = "RGBA"
    final_col.inputs["B"].default_value = (0.0, 0.0, 0.0, 1.0)
    nt.links.new(is_void.outputs["Value"], final_col.inputs["Factor"])
    nt.links.new(bf_mix.outputs["Result"], final_col.inputs["A"])
    nt.links.new(final_col.outputs["Result"], bsdf.inputs["Base Color"])

    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.25
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.62
    ramp.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
    ramp.color_ramp.elements[1].position = 0.96
    ramp.color_ramp.elements[1].color = (0.14, 0.85, 0.78, 1.0)
    nt.links.new(lw.outputs["Facing"], ramp.inputs["Fac"])

    not_void = nt.nodes.new("ShaderNodeMath")
    not_void.operation = "SUBTRACT"
    not_void.inputs[0].default_value = 1.0
    nt.links.new(is_void.outputs["Value"], not_void.inputs[1])

    rim_mask = nt.nodes.new("ShaderNodeMath")
    rim_mask.operation = "MULTIPLY"
    rim_mask.inputs[1].default_value = 0.28
    nt.links.new(not_void.outputs["Value"], rim_mask.inputs[0])

    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Emission Color"])
    nt.links.new(rim_mask.outputs["Value"], bsdf.inputs["Emission Strength"])

    void_shader = nt.nodes.new("ShaderNodeEmission")
    void_shader.inputs["Color"].default_value = (0.0, 0.0, 0.0, 1.0)
    void_shader.inputs["Strength"].default_value = 0.0

    mix_sh = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(is_void.outputs["Value"], mix_sh.inputs["Fac"])
    nt.links.new(bsdf.outputs["BSDF"], mix_sh.inputs[1])
    nt.links.new(void_shader.outputs["Emission"], mix_sh.inputs[2])
    nt.links.new(mix_sh.outputs["Shader"], out.inputs["Surface"])

    obj.data.materials.clear()
    obj.data.materials.append(mat)


def add_light(name, kind, loc, rot_deg, energy, color, size=2.5):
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
    scene.render.resolution_x = 1024
    scene.render.resolution_y = 1024
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = "AgX"

    world = bpy.data.worlds.new("PreviewWorld")
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.010, 0.018, 0.032, 1.0)
        bg.inputs["Strength"].default_value = 0.42
    scene.world = world

    add_light("KeyLight", "AREA", (2.8, -2.6, 2.7), (52, 0, 46), 440, (0.80, 0.94, 1.0), size=2.0)
    add_light("FillSide", "AREA", (-3.4, -1.6, 0.7), (78, 0, -64), 130, (0.50, 0.76, 0.88), size=2.4)
    add_light("SoulFireBounce", "AREA", (0.0, -1.6, -3.5), (155, 0, 0), 390, (0.08, 0.96, 0.88), size=2.8)
    add_light("VioletBackRim", "AREA", (-1.8, 3.6, 0.4), (82, 0, 152), 290, (0.58, 0.16, 1.0), size=3.0)

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    # 1. Hero 3/4 Front View
    cam_obj.location = (2.40, -4.65, 0.15)
    look_at(cam_obj, (0.0, 0.18, -0.82))
    scene.render.filepath = PREVIEW_HERO
    bpy.ops.render.render(write_still=True)
    print(f"[wraith] rendered 3/4 front preview -> {PREVIEW_HERO}")

    # 2. Opposite Side-3/4 Diagnostic
    scene.render.resolution_x = 800
    scene.render.resolution_y = 800
    cam_obj.location = (-3.65, -2.80, -0.35)
    look_at(cam_obj, (0.0, 0.22, -0.82))
    scene.render.filepath = PREVIEW_ALT
    bpy.ops.render.render(write_still=True)
    print(f"[wraith] rendered side-3/4 diagnostic -> {PREVIEW_ALT}")


def main():
    clear_scene()
    collider = build_collider_mannequin()
    cloth_obj, cuff_indices, arm_p0 = build_unified_cloth_garment()
    baked_cloth = simulate_and_bake_cloth(cloth_obj, collider)
    void_bm = build_inner_hood_void(baked_cloth)
    hands_bm = build_bony_hands_bmesh(baked_cloth, cuff_indices, arm_p0)
    final_wraith = assemble_final_wraith(baked_cloth, void_bm, hands_bm)
    export_wraith_glb(final_wraith)
    render_previews(final_wraith)


if __name__ == "__main__":
    main()
