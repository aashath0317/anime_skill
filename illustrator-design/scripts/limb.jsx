// LIMBS in any pose, each drawn as one whole outline. Loaded when a drawing uses limb(, new Limb(, knee( or bent(. Guide: references/limbs.md
// bent(fn, draw): everything drawn in draw goes through fn([x, y]) -> [x, y]; a finished coat, tail or scarf bends like cloth and stays editable
var WARP = null, LIMB_B = B;
B = function (v) { var q = LIMB_B(v); return WARP ? WARP(q) : q; };
function bent(fn, draw) { // fn sees the numbers as they are written where bent() is called, also inside place() or under()
    var o = WARP, M = [T[0], T[1], T[2], T[3], T[4], T[5]], D = M[0] * M[3] - M[1] * M[2];
    function here(q) { var x = q[0] - M[4], y = q[1] - M[5], p = fn([(M[3] * x - M[2] * y) / D, (M[0] * y - M[1] * x) / D]), r = [M[0] * p[0] + M[2] * p[1] + M[4], M[1] * p[0] + M[3] * p[1] + M[5]]; return o ? o(r) : r; }
    WARP = here; draw(); WARP = o;
}
function limbWidth(t, L) { var i, u; if (t <= L[0][0]) return L[0][1]; for (i = 1; i < L.length; i++) if (t <= L[i][0]) { u = (t - L[i - 1][0]) / (L[i][0] - L[i - 1][0]); u = u * u * (3 - 2 * u); return L[i - 1][1] + (L[i][1] - L[i - 1][1]) * u; } return L[L.length - 1][1]; }
function limbPts(L) { var i, s = []; for (i = 0; i < L.length; i++) s.push(L[i][0].toFixed(1) + "," + L[i][1].toFixed(1) + (L[i][2] ? "*" : "")); return s.join(" "); }
// the middle joint from the two ends: knee([hip], [ankle], thigh, shin, 1) bends to the right, -1 to the left. The lengths never change (at most 3 % when she stretches)
function knee(a, c, l1, l2, side) {
    var d = Math.sqrt(Math.pow(c[0] - a[0], 2) + Math.pow(c[1] - a[1], 2)), R = l1 + l2, k = d > R * 0.95 ? d / (R * 0.95 + R * 0.047 * (1 - Math.exp(-(d - R * 0.95) / (R * 0.047)))) : 1, x, h, e;
    l1 *= k; l2 *= k; x = (l1 * l1 - l2 * l2 + d * d) / (2 * d); h = Math.sqrt(Math.max(0, l1 * l1 - x * x)) * (side || 1); e = [(c[0] - a[0]) / d, (c[1] - a[1]) / d];
    return [a[0] + e[0] * x + e[1] * h, a[1] + e[1] * x - e[0] * h];
}
function limbCross(P, Q) { // where two lines of points meet: [index in P, index in Q, place]
    var i, j, a, b, c, d, n, u, v; for (i = P.length - 2; i >= 0; i--) for (j = 0; j < Q.length - 1; j++) { a = P[i]; b = P[i + 1]; c = Q[j]; d = Q[j + 1]; n = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]); if (Math.abs(n) < 1e-9) continue; u = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / n; v = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / n; if (u >= 0 && u <= 1 && v >= 0 && v <= 1) return [i, j, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 1]]; }
    return null;
}
// a, b, c = shoulder, elbow, wrist or hip, knee, ankle. right, left = widths from the bone to the outline, [[t, width], ...], t 0..1 on the first bone, 1..2 on the second (right = the right hand side when the limb hangs down)
function Limb(a, b, c, right, left) {
    var A = Math.atan2(b[1] - a[1], b[0] - a[0]), C = Math.atan2(c[1] - b[1], c[0] - b[0]), l1 = Math.sqrt(Math.pow(b[0] - a[0], 2) + Math.pow(b[1] - a[1], 2)), l2 = Math.sqrt(Math.pow(c[0] - b[0], 2) + Math.pow(c[1] - b[1], 2)), k = C - A, me = this;
    while (k > Math.PI) k -= 2 * Math.PI; while (k < -Math.PI) k += 2 * Math.PI; this.bend = k; this.A = A; this.C = C;
    function off(p, g, s, w) { return [p[0] + Math.sin(g) * s * w, p[1] - Math.cos(g) * s * w]; }
    // a place on the limb: t along it, m across it (-1 left outline, 0 bone, 1 right outline)
    this.at = function (t, m, corner) { var r = 0.24, s = m < 0 ? -1 : 1, w = limbWidth(t, s > 0 ? right : left) * Math.abs(m), g = t < 1 - r ? A : (t > 1 + r ? C : A + k * (t - 1 + r) / (2 * r)), p = off(t <= 1 ? [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] : [b[0] + (c[0] - b[0]) * (t - 1), b[1] + (c[1] - b[1]) * (t - 1)], g, s, w); p[2] = corner; return p; };
    // one outline from t0 to t1; on the inner side of a bend both halves end where they really meet, in one corner
    this.edge = function (t0, t1, s, n) {
        var i, t, L = [], fold = s == (k > 0 ? -1 : 1) && Math.abs(k) > 0.4 && Math.min(t0, t1) < 1 && Math.max(t0, t1) > 1, lo = Math.min(t0, t1), hi = Math.max(t0, t1), P = [], Q = [], x; n = n || 14;
        if (!fold) { for (i = 0; i <= n; i++) L.push(me.at(t0 + (t1 - t0) * i / n, s)); return L; }
        function flat(t) { var w = limbWidth(t, s > 0 ? right : left); return t <= 1 ? off([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], A, s, w) : off([b[0] + (c[0] - b[0]) * (t - 1), b[1] + (c[1] - b[1]) * (t - 1)], C, s, w); }
        for (i = 0; i <= 10; i++) { P.push(flat(lo + (1 - lo) * i / 10)); Q.push(flat(1.0001 + (hi - 1.0001) * i / 10)); }
        x = limbCross(P, Q); if (x) { L = P.slice(0, x[0] + 1); L.push(x[2]); L = L.concat(Q.slice(x[1] + 1)); } else L = P.slice(0, 10).concat(Q.slice(1));
        return t0 < t1 ? L : L.reverse();
    };
    this.line = function (list) { var i, s = []; for (i = 0; i < list.length; i++) s.push(me.at(list[i][0], list[i][1], list[i][2])); return limbPts(s); };
}
// limb(c, name, [a, b, c], {right, left, from, to, fill, shadeFill, line, width, shade: -1 left / 1 right, folds: false, inside: function (g, L) {}}): sleeve or trouser leg in one call; returns the Limb for hands, cuffs and boots
function limb(c, name, J, o) {
    var L = new Limb(J[0], J[1], J[2], o.right, o.left), t0 = o.from === undefined ? 0 : o.from, t1 = o.to || 2, r = L.edge(t0, t1, 1), l = L.edge(t1, t0, -1), s = o.shade || -1, i, S = [], M;
    r[0][2] = r[r.length - 1][2] = l[0][2] = l[l.length - 1][2] = 1;
    part(c, name, limbPts(r.concat(l)), { fill: o.fill, line: o.line, width: o.width, inside: function (g) {
        if (o.shadeFill) { M = [[t0 - 0.05, 0.45, 1], [0.3, 0.2], [0.62, 0.36], [0.88, 0.46], [1, -0.05, 1], [1.1, 0.3], [1.35, 0.32], [t1 + 0.05, 0.1, 1]]; for (i = 0; i < M.length; i++) S.push(L.at(M[i][0], M[i][1] * s, M[i][2])); S = S.concat(L.edge(t1, t0, s)); S[M.length][2] = S[S.length - 1][2] = 1; shape(g, "Shade", limbPts(S), o.shadeFill); }
        if (o.folds !== false) { i = L.bend > 0 ? -1 : 1; pen(g, "Fold 1", L.line([[0.93, 0.95 * i], [0.98, 0.45 * i], [1.02, 0]]), o.line, (o.width || 4) * 0.6, "start"); pen(g, "Fold 2", L.line([[1.1, 0.95 * i], [1.1, 0.5 * i], [1.07, 0.1 * i]]), o.line, (o.width || 4) * 0.55, "start"); }
        if (o.inside) o.inside(g, L);
    } });
    return L;
}
