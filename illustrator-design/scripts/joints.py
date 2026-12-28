# joints for a traced figure: finds the largest circle that fits into a limb and lets the outer part end in it
# from joints import dist, joint, zone, limb      (picture = path; polygons in picture pixels, rough, a little larger than the limb)
import cv2, math, numpy as np
def dist(picture, polys):
    "how far every pixel of the figure is from its outline, only inside the polygons"
    m = cv2.imdecode(np.fromfile(picture, np.uint8), 1).astype(np.float32); g = np.median(np.concatenate([m[:6].reshape(-1, 3), m[:, :6].reshape(-1, 3)]), 0)
    n = (np.abs(m - g).max(2) <= 26).astype(np.uint8); _, l = cv2.connectedComponents(n, connectivity=4); edge = np.setdiff1d(np.unique(np.r_[l[0], l[-1], l[:, 0], l[:, -1]]), [0]); f = (~np.isin(l, edge)).astype(np.uint8); z = np.zeros_like(f)
    for q in polys: cv2.fillPoly(z, [np.int32(np.round(q))], 1)
    return cv2.distanceTransform(f & z, cv2.DIST_L2, 5)
def joint(picture, polys, at, near=26):
    "[x, y, radius] near the place where the limb bends. at with three numbers = set by hand (half hidden limbs)"
    if len(at) == 3: return list(at)
    d = dist(picture, polys); yy, xx = np.mgrid[0:d.shape[0], 0:d.shape[1]]; w = np.where((xx - at[0]) ** 2 + (yy - at[1]) ** 2 <= near * near, d, 0); y, x = np.unravel_index(np.argmax(w), w.shape); return [int(x), int(y), round(float(w[y, x]), 1)]
def half(poly, c, to):
    "the part of a polygon on the side of the next joint"
    d = (to[0] - c[0], to[1] - c[1]); f = lambda q: (q[0] - c[0]) * d[0] + (q[1] - c[1]) * d[1]; o = []
    for i in range(len(poly)):
        a, b = poly[i], poly[(i + 1) % len(poly)]; u, v = f(a), f(b)
        if u >= 0: o.append(list(a))
        if (u >= 0) != (v >= 0): t = u / (u - v); o.append([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
    return o or [[0, 0], [1, 0], [0, 1]]
def zone(polys, c, to, ink=5):
    "area of the outer part: everything beyond the joint and the circle itself without its line"
    return [half(q, c, to) for q in polys] + [[[c[0] + (c[2] - ink) * math.cos(i * math.pi / 18), c[1] + (c[2] - ink) * math.sin(i * math.pi / 18)] for i in range(36)]]
def limb(picture, upper, lower, first, second, end, more=[]):
    "arm or leg: areas of the lower and the upper half for trace.py (lower first in the list of parts) and both joints"
    a = joint(picture, [upper] + more, first, 20); b = joint(picture, [upper, lower], second); return dict(lower=zone([upper, lower], b, end), upper=zone([upper, lower], a, b), joints=[a, b])
