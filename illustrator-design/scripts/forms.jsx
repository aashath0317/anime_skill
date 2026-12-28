// FORMS: what a limb does when it folds and what cloth does when it bends, hangs or wraps. Pure numbers, no drawing: the same file runs in Illustrator and in Node.
// Points are [x, y] or [x, y, 1] (1 = corner). x to the right, y down, z towards us. Guide: references/causes.md
var FORM = (function () {
    var F = {}, PI = Math.PI;
    function len(q) { return Math.sqrt(q[0] * q[0] + q[1] * q[1]); }
    function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
    function add(p, q, k) { if (k === undefined) k = 1; return [p[0] + q[0] * k, p[1] + q[1] * k]; }
    function mix(p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }
    function dot(a, b) { return a[0] * b[0] + a[1] * b[1]; }
    function unit(q) { var l = len(q) || 1; return [q[0] / l, q[1] / l]; }
    function ease(x, a, b) { x = (x - a) / (b - a); x = x < 0 ? 0 : (x > 1 ? 1 : x); return x * x * (3 - 2 * x); }
    function corner(p) { return [p[0], p[1], 1]; }
    function gap(u, v) { var g = (v - u) % (2 * PI); if (g > PI) g -= 2 * PI; if (g < -PI) g += 2 * PI; return g; } // way from one angle to another
    function turn(q, a) { var c = Math.cos(a), s = Math.sin(a); return [q[0] * c - q[1] * s, q[0] * s + q[1] * c]; }
    F.text = function (L) { var i, s = []; for (i = 0; i < L.length; i++) s.push((Math.round(L[i][0] * 10) / 10) + "," + (Math.round(L[i][1] * 10) / 10) + (L[i][2] ? "*" : "")); return s.join(" "); };
    // where two lines of points meet, searched from the end of P: [index in P, index in Q, place]
    function cross(P, Q) {
        var i, j, a, b, c, d, n, u, v;
        for (i = P.length - 2; i >= 0; i--) for (j = 0; j < Q.length - 1; j++) {
            a = P[i]; b = P[i + 1]; c = Q[j]; d = Q[j + 1]; n = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]); if (Math.abs(n) < 1e-9) continue;
            u = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / n; v = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / n;
            if (u >= 0 && u <= 1 && v >= 0 && v <= 1) return [i, j, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]];
        }
        return null;
    }
    // an arch between two points: h = how far the middle leaves the straight line, as a share of its length (plus = to the left of the way)
    function arch(a, b, h, n) { var i, t, L = [], d = sub(b, a), q = [d[1], -d[0]]; n = n || 4; for (i = 0; i <= n; i++) { t = i / n; L.push(add(mix(a, b, t), q, h * 4 * t * (1 - t))); } return L; }
    F.arch = arch; F.mix = mix; F.add = add; F.unit = unit; F.turn = turn; F.ease = ease; F.cross = cross; F.sub = sub; F.dot = dot; F.len = len;

    // SLEEVE or trouser leg over one bent limb.
    // J = [shoulder, elbow, end of the sleeve]. o.w = half width in the middle of the upper arm. o.body = direction from the shoulder to the trunk. o.top, o.pit = where the sleeve leaves the trunk (shoulder line, armpit)
    F.sleeve = function (J, o) {
        var S = J[0], E = J[1], W = J[2], w = o.w, d1 = unit(sub(E, S)), d2 = unit(sub(W, E)), l1 = len(sub(E, S)), l2 = len(sub(W, E)), body = unit(o.body || [1, 0]), down = unit(o.down || [0, 1]), PIT = o.pit, MD = [d1[1], -d1[0]]; if (dot(MD, body) < 0) MD = [-MD[0], -MD[1]];
        // an arm in front of the chest hides the armpit: its inner line starts on the chest, in front of the shoulder
        if (PIT && o.kind !== "leg" && dot(d1, down) > 0.5 && dot(sub(PIT, S), MD) < 0.35 * w) PIT = add(add(S, d1, 0.36 * l1), MD, w * 1.02);
        var ang = Math.atan2(d1[0] * d2[1] - d1[1] * d2[0], dot(d1, d2)), bend = Math.abs(ang) * 180 / PI, L1 = [d1[1], -d1[0]], s = ang > 0 ? -1 : 1, i, R = { folds: [], shades: [], say: [] };
        // sides of the upper arm: "in" = where the forearm goes, "lat" = away from the trunk
        var under = PIT ? sub(PIT, S) : add([body[0] * 0.4, body[1] * 0.4], down), lat = dot(L1, under) < 0 ? 1 : -1; var lift = Math.acos(Math.max(-1, Math.min(1, dot(d1, down)))) * 180 / PI; if (bend < 14) s = (lift > 95 ? lat : -lat) * (o.flip ? -1 : 1);
        var in1 = [L1[0] * s, L1[1] * s], out1 = [-in1[0], -in1[1]], L2 = [d2[1], -d2[0]], in2 = [L2[0] * s, L2[1] * s], out2 = [-in2[0], -in2[1]], latIn = lat == s;
        var step = ease(lift, 13, 26) * (o.step === undefined ? 1 : o.step), b1 = ease(bend, 15, 70) * (o.kind === "leg" ? 0.62 : 1), deep = ease(bend, 78, 118), loose = o.loose || 0;
        var prof = o.profile || [[0, 1], [2, 1]]; function wide(t) { var i, u; if (t <= prof[0][0]) return prof[0][1]; for (i = 1; i < prof.length; i++) if (t <= prof[i][0]) { u = (t - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0]); return prof[i - 1][1] + (prof[i][1] - prof[i - 1][1]) * u * u * (3 - 2 * u); } return prof[prof.length - 1][1]; }
        function U(t, n, m, c) { var p = add(add(S, d1, l1 * t), n, w * m * wide(t)); if (c) p[2] = 1; return p; }
        function V(t, n, m, c) { var p = add(add(E, d2, l2 * (t - 1)), n, w * m * wide(t)); if (c) p[2] = 1; return p; }
        // --- the two edges of the upper arm, from the shoulder down
        function legEdge(n, side) { var c = bend < 14 && !o.quiet, k = 0.10, P = [U(0.2, n, 1.0), U(0.42, n, 1.0), U(0.64, n, 1.0)]; if (c && side > 0) P.push(U(0.80, n, 0.99, 1), U(0.86, n, 0.99 - k), U(0.915, n, 1.0 + k * 0.4, 1)); else P.push(U(0.84, n, 1.0)); return P; }
        function latEdge(n) { // one small roll: below it the cloth has its old width again
            var k = 0.21 * step, c = step > 0.25, up = ease(lift, 100, 125), P = [];
            if (up > 0.5) P.push(U(0.03, n, 1.12, 1), U(0.07, n, 1.30), U(0.13, n, 1.30, 1), U(0.19, n, 1.14)); else P.push(U(0.16, n, 1.04));
            P.push(U(0.26, n, 0.98, c)); if (c) P.push(U(0.285, n, 0.98 + 0.6 * k)); P.push(U(0.31, n, 0.98 + k, c)); if (c) P.push(U(0.36, n, 0.99 + k * 1.05)); P.push(U(0.42, n, 0.99 + k * 0.35, c)); P.push(U(0.56, n, 1.01 + 0.03 * b1)); P.push(U(0.74, n, 1.01 + 0.05 * b1)); return P;
        }
        function medEdge(n) {
            var q = 1.0 + 0.10 * loose, p = PIT, e, a, d, i, L = []; if (!p) return [U(0.2, n, q + 0.02), U(0.45, n, q + 0.03), U(0.62, n, q + 0.04), U(0.8, n, q)];
            a = dot(sub(p, S), d1) / l1; e = U(Math.max(0.93, a + 0.12), n, n === in1 ? 1.0 : 1.02 + 0.10 * b1); d = len(sub(e, p)); for (i = 1; i <= 3; i++) L.push(add(mix(p, e, i / 4), n, d * (n === in1 ? 0.075 : 0.035) * 4 * (i / 4) * (1 - i / 4))); return L;
        }
        var leg = o.kind === "leg", inU, outU; if (leg) { step = 0; inU = legEdge(in1, latIn ? 1 : -1); outU = legEdge(out1, latIn ? -1 : 1); if (PIT && !latIn) inU = [mix(PIT, inU[1], 0.5)].concat(inU.slice(1)); if (PIT && latIn) outU = [mix(PIT, outU[1], 0.5)].concat(outU.slice(1)); } else { inU = latIn ? latEdge(in1) : medEdge(in1); outU = latIn ? medEdge(out1) : latEdge(out1); }
        // --- outside of the elbow: stretched, round, a third wider
        var e, tip = [], n0 = Math.atan2(out1[1], out1[0]), dn = Math.atan2(out1[0] * out2[1] - out1[1] * out2[0], dot(out1, out2)), f, r, a;
        for (i = 0; i <= 4; i++) { f = i / 4; r = w * (1.01 + b1 * (0.13 + 0.62 * f - 0.30 * f * f)); if (bend < 14 && i % 2) continue; a = n0 + dn * f; tip.push(add(add(E, i == 0 ? d1 : d2, (i == 0 ? -1 : 0) * w * 0.35 * (1 - b1)), [Math.cos(a), Math.sin(a)], r)); }
        // round a right angle: the two outsides run straight and meet in a rounded corner
        var bony = leg ? 0 : ease(bend, 66, 92) * (1 - ease(bend, 122, 140));
        if (bony > 0) { a = add(S, out1, w * 1.06); e = add(E, out2, w * 1.14); f = d1[0] * d2[1] - d1[1] * d2[0]; r = ((e[0] - a[0]) * d2[1] - (e[1] - a[1]) * d2[0]) / f; e = add(a, d1, r); a = add(e, d1, -w * 1.02); f = add(e, d2, Math.min(w * 1.02, l2 * 0.75)); for (i = 0; i < tip.length; i++) { r = i / (tip.length - 1); tip[i] = mix(tip[i], add(add([a[0] * (1 - r) * (1 - r), a[1] * (1 - r) * (1 - r)], e, 2 * r * (1 - r)), f, r * r), bony); }
            e = []; for (i = 0; i < outU.length; i++) if (bony < 0.4 || dot(sub(outU[i], S), d1) < dot(sub(tip[0], S), d1) - 0.12 * w) e.push(outU[i]); outU = e; }
        var outV = [V(1.32, out2, 1 + 0.37 * b1 - 0.25 * bony), V(1.5, out2, 1 + 0.24 * b1 - 0.15 * bony), V(1.7, out2, 1 + 0.10 * b1 - 0.03 * bony), V(1.88, out2, 1.0), V(2, out2, 0.96)];
        if (bony > 0.4) { e = []; for (i = 0; i < outV.length; i++) if (i > outV.length - 3 || dot(sub(outV[i], E), d2) > dot(sub(tip[tip.length - 1], E), d2) + 0.12 * w) e.push(outV[i]); outV = e; }
        var inV = [V(1.0, in2, 1.0 + 0.16 * deep), V(1.2, in2, 1.06 + 0.20 * deep), V(1.45, in2, 1.05 + 0.14 * deep), V(1.7, in2, 1.0 + 0.04 * deep), V(1.88, in2, 0.97), V(2, in2, 0.95)];
        // --- inside of the elbow: too much cloth. Both halves end where they meet
        var P = [U(0.02, in1, 1.02)].concat(inU).concat([U(1.0, in1, 1.0), U(1.25, in1, 1.0)]), Q = [V(0.72, in2, 1.0)].concat(inV), x = cross(P, Q), C, K1, K2, roll;
        R.bend = bend; R.lift = lift;
        if (bend < 14) { // nearly straight: one small roll, no crease
            C = U(1, in1, 1.02); K1 = corner(U(0.93, in1, 1.0)); K2 = corner(V(1.0 + 0.07 * l1 / l2, in2, 1.0)); K1 = corner(U(0.93, in1, 1.03)); K2 = corner(V(1.0 + 0.075 * l1 / l2, in2, 0.95)); roll = [K1, U(0.965, in1, 1.12), V(1.0 + 0.035 * l1 / l2, in2, 1.08), K2]; if (o.quiet || (lift < 13 && !leg)) roll = [U(1, in1, 1.0)]; if (leg) { roll = [U(1, in1, 1.0)]; if (!o.quiet) roll.push(V(1.17, in2, 1.0, 1), V(1.25, in2, 0.92), V(1.35, in2, 1.02, 1)); for (i = 0, a = []; i < inV.length; i++) if (dot(sub(inV[i], E), d2) / l2 > 0.41) a.push(inV[i]); inV = [inV[0]].concat(a); } inU = inU.concat(roll); inV = inV.slice(1);
        } else {
            R.stub = !x || (l2 < 2.2 * w && bend > 108); if (R.stub || !x) { a = Math.max(0.2, Math.min(0.92, dot(sub(W, S), d1) / l1 - 0.75 * w / l1)); C = U(a, in1, 1.02); } else C = x[2];
            f = R.stub || !x ? 0 : 1 - ease(bend, 66, 100); // up to a right angle a roll fills the crease, then it closes to a sharp V
            K1 = corner(add(C, d1, -w * (0.10 + 0.42 * f))); K2 = R.stub || !x ? corner(C) : corner(add(C, d2, w * (0.06 + 0.34 * f)));
            a = unit(add(in1, in2)); roll = f > 0.12 ? [K1, add(mix(K1, K2, 0.38), a, w * 0.10 * f), add(mix(K1, K2, 0.75), a, w * 0.09 * f), K2] : [corner(C)];
        }
        if (o.tuck) { a = o.tuck; outV = [V(1.3, out2, 1 + 0.16 * b1), V(1.46, out2, 1.02 + 0.10 * b1), V(1.6, out2, 1.05, bend < 14 ? 0 : 1), V(1.72, out2, 1.14), V(1.86, out2, 1.13), V(1.95, out2, 1.04), V(2, out2, a)]; e = []; for (i = 0; i < inV.length; i++) if (dot(sub(inV[i], E), d2) / l2 < 0.5 || (inV[i][2] && dot(sub(inV[i], E), d2) / l2 < 0.55)) e.push(inV[i]); inV = e.concat([V(1.62, in2, 1.04, 1), V(1.74, in2, 1.14), V(1.87, in2, 1.12), V(1.95, in2, 1.03), V(2, in2, a)]); }
        // --- one outline for the whole sleeve
        function cut(L, k, from) { return from ? L.slice(k) : L.slice(0, k); }
        function T1(p) { return dot(sub(p, S), d1) / l1; } function T2(p) { return 1 + dot(sub(p, E), d2) / l2; }
        var r1, X, p0, p1, tc1 = T1(K1), tc2 = T2(K2), iu = [], iv = [], pit = PIT || null, top = o.top || null, tipP;
        if (bend >= 14) { for (i = 0; i < inU.length; i++) if (T1(inU[i]) < tc1 - 0.03) iu.push(inU[i]); for (i = 0; i < inV.length; i++) if (!R.stub && T2(inV[i]) > tc2 + 0.03) iv.push(inV[i]); iu = iu.concat(roll); } else { iu = inU; iv = inV.slice(0); }
        tipP = add(E, unit(add(out1, out2)), w * (1.01 + 0.40 * b1)); if (bend > 150) tipP = add(E, d1, w * 1.4);
        // where the sleeve leaves the trunk: shoulder line and armpit
        var latRoot = top ? [corner(top)] : [corner(U(-0.12, latIn ? in1 : out1, 0.55))], medRoot = [], q = latIn ? out1 : in1; q = latIn ? in1 : out1;
        if (leg) { if (top) latRoot.push(mix(top, U(0.2, q, 1.0), 0.5)); } else if (top && lift > 95) latRoot.push(mix(top, U(0.03, q, 1.12), 0.5)); else if (top) { // ball of the shoulder: large and soft when the arm hangs, small when it is lifted
            r = w * (1.16 + 0.80 * (1 - ease(lift, 35, 88))); var cb = add(add(S, q, w * 1.04 - r), d1, r - w * 1.16); a = len(sub(top, cb)); e = Math.atan2(top[1] - cb[1], top[0] - cb[0]); X = a > r ? Math.acos(r / a) : 0; f = Math.atan2(q[1], q[0]); p0 = e + X; p1 = e - X;
            p0 = Math.abs(gap(p0, f)) < Math.abs(gap(p1, f)) ? p0 : p1; r1 = gap(p0, f); X = add(cb, [Math.cos(p0), Math.sin(p0)], r); if (len(sub(top, X)) > 0.9 * w) latRoot.push(mix(top, X, 0.5)); latRoot.push(X); e = Math.max(1, Math.round(Math.abs(r1) / 0.30)); for (i = 1; i < e; i++) { a = p0 + r1 * i / e; latRoot.push(add(cb, [Math.cos(a), Math.sin(a)], r)); }
        } else latRoot.push(U(0.04, q, 0.98)); q = latIn ? out1 : in1;
        if (pit) medRoot.push(corner(pit)); else medRoot.push(corner(U(0.06, q, 0.9)));
        var outRoot = latIn ? medRoot : latRoot, inRoot = latIn ? latRoot : medRoot, tp = pit ? T1(pit) : 0, oU = [], iU = [];
        for (i = 0; i < outU.length; i++) oU.push(outU[i]); for (i = 0; i < iu.length; i++) iU.push(iu[i]);
        var eo = corner(outV[outV.length - 1]), ei = corner(iv.length ? iv[iv.length - 1] : V(2, in2, 0.95)), outer = outRoot.concat(oU).concat(tip).concat(outV.slice(0, -1)), inner = inRoot.concat(iU).concat(iv.slice(0, -1));
        f = o.under === undefined ? (o.tuck ? 0.4 : 0.2) : o.under; R.outline = outer.concat([eo]).concat(f ? [corner(add(mix(eo, ei, o.tuck ? 0.16 : 0.2), d2, w * f)), corner(add(mix(ei, eo, o.tuck ? 0.16 : 0.2), d2, w * f))] : []).concat([ei]).concat(inner.slice(0).reverse()); R.gap = f ? 2 : 0;
        R.lines = [{ p: outer.concat([eo]), w: 1, mode: "out" }, { p: inner.concat([ei]), w: 0.95, mode: "out" }];
        // --- folds: each one starts at a held or pinched place and thins out towards the next one
        function fold(p, w0, mode) { R.folds.push({ p: p, w: w0, mode: mode || "start" }); }
        function wedge(L, h, side) { var i, M = [], n = L.length, t, g; for (i = 0; i < n; i++) M.push(L[i]); for (i = n - 2; i > 0; i--) { t = i / (n - 1); g = unit(sub(L[Math.min(n - 1, i + 1)], L[i - 1])); M.push(add(L[i], [g[1] * side, -g[0] * side], w * h * 4 * t * (1 - t))); } M[0] = corner(M[0]); M[n - 1] = corner(M[n - 1]); return M; }
        function tame(a, b, h, L) { var t, i, e, x; for (t = 1; t > 0.3; t -= 0.1) { e = arch(a, mix(a, b, t), h, 4); x = false; for (i = 0; i < L.length; i++) if (cross(e.slice(1), L[i])) x = true; if (!x) break; } return t < 0.55 ? null : arch(a, mix(a, b, t < 1 ? t * 0.86 : 1), h, 4); } // folds never cross; one that has no room is left out
        var sU = in1[0] * d1[1] - in1[1] * d1[0] > 0 ? 1 : -1;
        if (leg && bend < 14) { fold(arch(V(1.18, in2, 1.0), V(1.12, in2, 0.35), 0.08, 3), 0.5); }
        else if (bend < 14) { fold(arch(K2, U(0.99, out1, 0.25), 0.16 * sU), 0.6); fold(arch(add(K1, d1, -w * 0.1), U(0.9, in1, 0.25), 0.05), 0.5); }
        else {
            if (R.stub) { fold(arch(U(0.9, out1, 0.95), U(0.78, out1, 0.1), 0.12 * -s, 3), 0.6); fold(arch(V(1, out2, 0.95), U(0.86, out1, 0.0), 0.16 * -s, 4), 0.65); }
            else if (deep > 0.3) { // the edge of the part in front runs on into the bend
                X = add(E, in2, w * 0.74); e = [C]; for (i = 0.75; i > 0; i -= 0.25) e.push(add(add(E, d2, dot(sub(C, E), d2) * i), in2, w * (1.02 + 0.22 * Math.sin(PI * i)))); e.push(X); fold(e, 0.85, "start"); R.over = e;
                p0 = mix(e[1], e[2], 0.6); p1 = add(p0, turn([-d2[0], -d2[1]], -0.16 * s), w * 1.42); e = tame(p0, p1, 0.18 * s, [R.over]); X = e || R.over; if (e) { fold(e, 0.7); R.shades.push({ p: wedge(e, 0.22, s), k: "fold" }); }
                p0 = mix(R.over[2], R.over[3], 0.6); p1 = add(p0, turn([-d2[0], -d2[1]], 0.2 * s), w * 1.05); e = tame(p0, p1, 0.2 * s, [R.over, X]); if (e) { fold(e, 0.6); R.shades.push({ p: wedge(e, 0.18, -s), k: "fold" }); }
            } else {
                f = ease(bend, 24, 52); p0 = mix(K2, C, 0.4); p1 = mix(C, tipP, 0.36 + 0.26 * f); e = arch(p0, p1, 0.24 * s, 4); fold(e, 0.62 + 0.12 * f); X = arch(mix(p0, p1, 0.1), mix(p0, p1, 0.98), 0.03 * s, 3);
                if (f > 0.4) { fold([X[1], X[2], X[3]], 0.45, "end"); R.shades.push({ p: [corner(e[0]), e[1], e[2], e[3], corner(e[4]), X[2], X[1]], k: "fold" }); }
                e = arch(K1, U(Math.max(0.5, tc1 - 0.22), in1, 0.42), -0.10 * s, 3); fold(e, 0.5); R.shades.push({ p: wedge(e, 0.2, s), k: "fold" });
                e = arch(V(tc2 + 0.16, in2, 0.98), V(tc2 + 0.02, in2, 0.05), 0.08 * s, 3); if (f > 0.4) fold(e, 0.5);
            }
        }
        if (o.tuck) { fold(arch(V(1.63, out2, 1.0), V(1.74, out2, 0.15), -0.12 * s, 3), 0.55); fold(arch(V(1.66, in2, 1.0), V(1.80, in2, 0.2), 0.10 * s, 3), 0.5); R.shades.push({ p: [corner(V(1.62, in2, 1.3)), corner(V(1.64, in2, 0.9)), V(1.78, in2, 0.35), V(1.9, in2, 0.1), corner(V(1.99, out2, 0.55)), corner(V(2.1, out2, 0.6)), corner(V(2.1, in2, 1.4))], k: "side" }); }
        if (leg && bend < 14 && o.kneecap !== false) { e = arch(U(0.955, out1, 0.5), U(0.95, in1, 0.45), -0.16 * s, 4); fold(e, 0.6, "both"); R.shades.push({ p: [corner(e[0]), e[1], e[2], e[3], corner(e[4]), V(1.13, in1, 0.2), V(1.15, out1, 0.12)], k: "fold" }); }
        // shoulder: the step and the armpit pull at each other
        var LA = latIn ? in1 : out1, ME = latIn ? out1 : in1, sl = latIn ? s : -s;
        if (step > 0.25) { e = arch(U(0.265, LA, 0.95), U(0.17, LA, 0.05), 0.1 * sl, 3); fold(e, 0.55); R.shades.push({ p: wedge(e, 0.16, -sl), k: "fold" }); e = arch(U(0.32, LA, 0.66), U(0.42, LA, 0.02), -0.08 * sl, 3); fold(e, 0.55, "both"); R.shades.push({ p: wedge(e, 0.24, -sl), k: "fold" }); }
        if (pit && lift > 18 && !leg) { e = arch(add(pit, unit(sub(E, pit)), w * 0.1), mix(pit, U(0.62, LA, 0.2), 0.66), 0.07 * sl, 3); fold(e, 0.55, "end"); }
        if (lift > 95 && pit && !leg) { fold(arch(mix(pit, U(0.3, ME, 0.6), 0.25), U(0.02, LA, 0.55), 0.05 * sl, 4), 0.55, "both"); fold(arch(mix(pit, U(0.5, ME, 0.6), 0.6), U(0.2, LA, 0.5), 0.05 * sl, 4), 0.5, "both"); }
        if (leg && pit && lift > 12) { r1 = ease(lift, 12, 45); fold(arch(add(pit, unit(sub(mix(U(0.25, LA, 0.7), U(0.1, LA, 0.7), r1), pit)), w * 0.1), mix(pit, mix(U(0.25, LA, 0.7), U(0.1, LA, 0.7), r1), 0.45 + 0.35 * r1), 0.06 * sl, 3), 0.65); fold(arch(add(pit, unit(sub(U(0.45, LA, 0.4), pit)), w * 0.1), mix(pit, U(0.45, LA, 0.4), 0.6), 0.05 * sl, 3), 0.5); }
        // --- shade: a band on the side turned away from the light. It ends in a point at the armpit, at the crease and at the cuff; round the outside of the elbow it goes on
        var light = unit(o.light || [0.5, 0.87]), g1 = dot(in1, light) > dot(out1, light) ? in1 : out1, g2 = dot(in2, light) > dot(out2, light) ? in2 : out2, k1 = 0.32 + 0.30 * Math.abs(dot(g1, light)), k2 = 0.32 + 0.30 * Math.abs(dot(g2, light)), B1 = [], B2 = [], wave = [1.0, 1.35, 1.0, 1.3, 1.05, 1.25], tl = dot(sub(tipP, E), light) > 0 && bend > 24, goon = g1 === out1 && g2 === out2;
        e = g1 === out1 ? outU : inU; f = g1 === ME && pit ? pit : U(0.14, g1, 1.0); B1 = [corner(f)]; X = [];
        for (i = 0; i < e.length; i++) if (T1(e[i]) > T1(f) + 0.08 && T1(e[i]) < 0.9 && !(X.length && T1(e[i]) - T1(X[X.length - 1]) < 0.07)) X.push(e[i]);
        for (i = 0; i < X.length; i++) B1.push(add([X[i][0], X[i][1]], g1, -w * wide(0.5) * k1 * wave[i % 6]));
        p0 = unit(sub(tipP, E)); p1 = add(E, p0, w * 0.70);
        function tailOf(list, g) { var i, t = [1.2, 1.42, 1.64, 1.84], M = []; for (i = 0; i < 4; i++) M.push(V(t[i], g, 1 + (g === out2 ? 0.25 * b1 * (1.7 - t[i]) : 0) - k2 * wave[(i + 1) % 6])); list.push.apply(list, M); f = V(2.0, g, o.tuck ? 0.75 : 0.62); list.push(corner(f)); list.push(corner(add(f, d2, w))); list.push(corner(add(add(f, d2, w), g, 2.4 * w))); }
        if (goon) { B1.push(p1); tailOf(B1, out2); B1.push(corner(add(E, p0, 3 * w))); B1.push(corner(add([B1[0][0], B1[0][1]], g1, 2.4 * w))); R.shades.unshift({ p: B1, k: "side" }); }
        else {
            f = g1 === in1 ? C : U(1.0, g1, 1.0); if (g1 === out1 && tl) { B1.push(p1); f = V(1.45, out2, 1 + 0.2 * b1); } B1.push(corner(f)); if (g1 === out1 && tl) B1.push(corner(add(E, p0, 3 * w))); else B1.push(corner(add(f, g1 === in1 ? unit(add(in1, in2)) : g1, 2.4 * w))); B1.push(corner(add([B1[0][0], B1[0][1]], g1, 2.4 * w))); R.shades.unshift({ p: B1, k: "side" });
            f = g2 === in2 ? C : V(1.03, g2, 1 + 0.2 * b1); B2 = [corner(f)]; if (g2 === out2 && tl) { B2 = [corner(U(0.72, out1, 1.0)), p1]; } tailOf(B2, g2); B2.push(corner(g2 === out2 && tl ? add(E, p0, 3 * w) : (g2 === in2 ? add(C, unit(add(in1, in2)), 2.4 * w) : add(V(1.03, g2, 1), g2, 2.4 * w)))); R.shades.unshift({ p: B2, k: "side" });
            if (tl && g1 !== out1 && g2 !== out2) R.shades.unshift({ p: [corner(U(0.74, out1, 1.0)), p1, corner(V(1.42, out2, 1 + 0.2 * b1)), corner(add(V(1.42, out2, 1), out2, 2 * w)), add(E, p0, 3 * w), corner(add(U(0.74, out1, 1), out1, 2 * w))], k: "side" });
        }
        R.bend = bend; R.lift = lift; R.crease = C; R.tip = tipP; R.dir = [d1, d2]; R.side = { in1: in1, in2: in2, out1: out1, out2: out2, latIn: latIn }; R.end = { p: W, d: d2, w: w * 0.96 };
        R.at = function (t, m) { return t <= 1 ? U(t, m < 0 ? in1 : out1, Math.abs(m)) : V(t, m < 0 ? in2 : out2, Math.abs(m)); };
        return R;
    };
    F.leg = function (J, o) { var q = {}, i; for (i in o) if (o.hasOwnProperty(i)) q[i] = o[i]; q.kind = "leg"; if (!q.profile) q.profile = [[0, 1.42], [0.45, 1.2], [0.85, 1.0], [2, 1.0]]; return F.sleeve(J, q); };

    // the eye stands a little above the middle of the figure: rings below it curve down, rings above it curve up. z = share of the direction that comes towards us (-1 .. 1)
    F.EYE = 0.2;
    // half of an ellipse round c, across the direction d. side 1 = curved forwards (along d), -1 = curved back
    F.ring = function (c, d, r, flat, side, n) { var i, a, L = [], q = [-d[1], d[0]]; n = n || 6; for (i = 0; i <= n; i++) { a = PI * i / n; L.push(add(add(c, q, -r * Math.cos(a)), d, r * flat * side * Math.sin(a))); } return L; };
    // CUFF at the end of a sleeve. p = end of the sleeve, d = direction of the forearm on paper, z = towards us (+) or away (-). o.r half width, o.len length, o.trim width of the stripe, o.trimAt "arm" or "hand"
    F.cuff = function (p, d, z, o) {
        var r = o.r, k = Math.max(-0.9, Math.min(0.9, z + (o.eye === undefined ? F.EYE * -d[1] : o.eye))), flat = Math.max(0.10, Math.abs(k)), see = k > 0, l = o.len * Math.sqrt(Math.max(0.12, 1 - z * z)), a = add(p, d, -l * 0.28), b = add(a, d, l), s = see ? -1 : 1, r2 = r * (o.flare || 1.05), R = { see: see, flat: flat }, A, B, H, i;
        A = F.ring(a, d, r, flat, s); B = F.ring(b, d, r2, flat, s); H = F.ring(b, d, r2, flat, -s); // A = edge at the arm, B = edge at the hand in front of the wrist, H = the edge behind the wrist
        A[0] = corner(A[0]); A[6] = corner(A[6]); B[0] = corner(B[0]); B[6] = corner(B[6]);
        R.pts = A.concat(B.slice(0).reverse()); R.back = see ? H.concat(B.slice(1, -1).reverse()) : null; R.backLine = H; R.armLine = A; R.handLine = B; R.hand = add(b, d, see ? -r * flat * 0.4 : -r * 0.35);
        A = F.ring(a, d, r, flat, s); B = F.ring(add(a, d, o.trim * (0.4 + 0.6 * l / o.len)), d, r + (r2 - r) * 0.3, flat, s); if (o.trimAt === "hand") { A = F.ring(add(b, d, -o.trim * (0.4 + 0.6 * l / o.len)), d, r2, flat, s); B = F.ring(b, d, r2, flat, s); }
        R.trimLine = o.trimAt === "hand" ? A : B; A[0] = corner(A[0]); A[6] = corner(A[6]); B[0] = corner(B[0]); B[6] = corner(B[6]); R.trim = A.concat(B.slice(0).reverse()); return R;
    };
    F.shadeRing = function (r, w) { var a = r.armLine, b = r.handLine, i = a[0][0] + a[0][1] * 0.6 > a[6][0] + a[6][1] * 0.6 ? 0 : 6, j = i ? 5 : 1, k = i ? 4 : 2; return [corner(a[i]), corner(mix(a[k], a[j], 0.4)), mix(mix(a[k], b[k], 0.5), a[j], 0.25), corner(mix(b[k], b[j], 0.2)), corner(b[i])]; };

    // WRAP: cloth that goes round something (scarf, belt, bandage, collar). Every edge of it is a ring: it disappears behind on both sides, is high at the back and low in front.
    // c = middle of the neck or waist where the top edge lies, up = direction of the axis on paper, r = half width of what is wrapped (cloth included). o.turns, o.high = height of one turn, o.sag = how much the front hangs (0 tight belt, 1 soft scarf), o.front = where the front of the body points on paper (-1 left, 0 to us, 1 right), o.z = axis leans to us (+) or away (-), o.slant = turns cross each other
    F.wrap = function (c, up, r, o) {
        up = unit(up); var right = [-up[1], up[0]], n = o.turns || 2, h = (o.high === undefined ? 0.42 : o.high) * r, sag = o.sag === undefined ? 1 : o.sag, fx = o.front || 0, fz = Math.sqrt(Math.max(0, 1 - fx * fx)), eye = Math.max(0.06, (o.eye === undefined ? 0.20 : o.eye) + (o.z || 0)), slant = o.slant === undefined ? 0.16 : o.slant, R = { rolls: [], folds: [], shades: [] }, i, k;
        // point on edge k (0 = top rim) at the angle a (0 left, 90 to us, 180 right, 270 behind)
        function edge(k, a) {
            var g = k / n, rr = r * (1 + (o.grow === undefined ? 0.26 : o.grow) * g), x = -Math.cos(a), d = Math.sin(a), low = (1 + x * fx + d * fz) / 2, drop = h * k * 0.62 + eye * rr * d + sag * r * (0.16 + 0.62 * g) * low * low + (o.spiral ? slant * r * x : (k > 0 && k < n ? slant * r * x * (k % 2 ? 1 : -1) : 0));
            return add(add(c, right, rr * x + fx * sag * r * 0.10 * g), up, -drop);
        }
        function run(k, a0, a1, m) { var i, L = []; for (i = 0; i <= m; i++) L.push(edge(k, a0 + (a1 - a0) * i / m)); return L; }
        R.edge = edge; R.inside = run(0, PI, 2 * PI, 8).concat(run(0, 0, PI, 8).slice(1, -1)); R.insideLine = run(0, PI * 0.9, 2.1 * PI, 10);
        for (k = n - 1; k >= 0; k--) { // the lower turn first, the upper one lies on it
            var T0 = run(k, 0.09 * PI, 0.91 * PI, 8), B0 = run(k + 1, 0.09 * PI, 0.91 * PI, 8), L0, R0, bulge = r * (0.05 + 0.24 * Math.min(0.5, h / r)), P, a, b;
            T0[0] = corner(T0[0]); T0[8] = corner(T0[8]); B0[0] = corner(B0[0]); B0[8] = corner(B0[8]); L0 = []; R0 = []; for (i = 1; i < 4; i++) { a = Math.sin(PI * i / 4); L0.push(add(mix(T0[0], B0[0], i / 4), right, -bulge * a)); R0.push(add(mix(T0[8], B0[8], i / 4), right, bulge * a)); }
            P = T0.concat(R0).concat(B0.slice(0).reverse()).concat(L0.slice(0).reverse()); R.rolls.push({ p: P, k: k, top: T0, bottom: B0, left: [T0[0]].concat(L0).concat([B0[0]]), right: [T0[8]].concat(R0).concat([B0[8]]) });
            function at(u, t) { return edge(k + u, t); }
            // folds run with the pull of the cloth: they start where it goes behind and end before the middle
            a = [at(0.40, 0.06 * PI), at(0.50, 0.2 * PI), at(0.60, 0.36 * PI), at(0.62, 0.52 * PI)]; b = [at(0.62, 0.95 * PI), at(0.52, 0.82 * PI), at(0.40, 0.68 * PI), at(0.34, 0.56 * PI)];
            if (h > r * 0.2) { R.folds.push({ p: k % 2 ? b : a, w: 0.6, mode: "start", k: k }); R.folds.push({ p: k % 2 ? [at(0.72, 0.1 * PI), at(0.76, 0.24 * PI), at(0.78, 0.38 * PI)] : [at(0.30, 0.93 * PI), at(0.36, 0.8 * PI), at(0.38, 0.68 * PI)], w: 0.5, mode: "start", k: k }); }
            // shade: under the turn above, and along the lower edge
            if (k > 0) R.shades.push({ k: k, p: T0.concat([at(0.08, 0.89 * PI), at(0.24, 0.7 * PI), at(0.27, 0.5 * PI), at(0.22, 0.3 * PI), at(0.06, 0.11 * PI)]) });
            R.shades.push({ k: k, p: [corner(at(1.0, 0.16 * PI)), at(0.86, 0.32 * PI), at(0.76, 0.5 * PI), at(0.70, 0.66 * PI), at(0.62, 0.82 * PI), corner(at(0.35, 1.0 * PI)), corner(add(at(0.7, PI), right, r * 0.5)), add(at(1.2, 0.7 * PI), up, -r * 0.2), add(at(1.2, 0.4 * PI), up, -r * 0.2)] });
        }
        return R;
    };

    // LOOSE: everything that is held at one end (scarf end, belt end, ponytail, coat tail). It leaves the knot in the direction it is pulled and bends over to where weight and air push it.
    // p = where it is held, d = direction in which it leaves, len = length. o.wind = [x, y], 1 = as strong as the weight of the thing; a runner makes his own wind against his way. o.light: hair 1.4, scarf 1.2, belt end 0.9, coat 0.5. o.stiff = how long it keeps its first direction (0.1 to 0.5), o.wave = flutter
    F.loose = function (p, d, len, o) {
        o = o || {}; var W = o.wind || [0, 0], k = o.light === undefined ? 1 : o.light, e = unit([W[0] * k, 1 + W[1] * k]), a0 = Math.atan2(d[1], d[0]), a1 = Math.atan2(e[1], e[0]), g = a1 - a0, st = o.stiff === undefined ? 0.22 : o.stiff, power = Math.min(1.6, Math.sqrt(W[0] * W[0] + W[1] * W[1]) * k), wv = o.wave === undefined ? 0.34 * power : o.wave, n = o.n || 12, i, t, a, L = [[p[0], p[1]]], q = [p[0], p[1]], m = o.waves || 1.15, ph = o.phase === undefined ? 0.4 : o.phase;
        while (g > PI) g -= 2 * PI; while (g < -PI) g += 2 * PI;
        for (i = 0; i < n * 3; i++) { t = (i + 0.5) / (n * 3); a = a0 + g * (1 - Math.exp(-t / st)) + wv * Math.min(1, t * 2.2) * Math.sin(2 * PI * (t * m + ph)); q = [q[0] + Math.cos(a) * len / (n * 3), q[1] + Math.sin(a) * len / (n * 3)]; if (i % 3 == 2) L.push(q); }
        return L;
    };
    function normal(L, i) { var a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], d = unit(sub(b, a)); return [d[1], -d[0]]; }
    F.normal = normal;
    // RIBBON along a loose line: w = [[place 0..1, half width], ...]. o.cut = how slanted the end is cut. o.turn = place where it turns over and shows its other side
    F.ribbon = function (L, w, o) {
        o = o || {}; var A = [], B = [], i, t, n = L.length, q, v, R = {}, c = o.cut === undefined ? 0.5 : o.cut, x = o.turn ? Math.round(o.turn * (n - 1)) : 0;
        function wide(t) { var i, u; for (i = 1; i < w.length; i++) if (t <= w[i][0]) { u = (t - w[i - 1][0]) / (w[i][0] - w[i - 1][0]); return w[i - 1][1] + (w[i][1] - w[i - 1][1]) * u; } return w[w.length - 1][1]; }
        for (i = 0; i < n; i++) { t = i / (n - 1); v = wide(t); if (x) v *= Math.max(0.08, Math.min(1, Math.abs(i - x) / (n * 0.16))) * (i < x ? 1 : -1); q = normal(L, i); A.push(add(L[i], q, v)); B.push(add(L[i], q, -v)); }
        q = unit(sub(L[n - 1], L[n - 2])); v = wide(1); A[n - 1] = corner(add(A[n - 1], q, v * c)); B[n - 1] = corner(add(B[n - 1], q, -v * c)); A[0] = corner(A[0]); B[0] = corner(B[0]);
        R.a = A; R.b = B; if (x) { R.first = A.slice(0, x + 1).concat(B.slice(0, x + 1).reverse()); R.second = A.slice(x).concat(B.slice(x).reverse()); } R.p = A.concat(B.slice(0).reverse()); R.shades = []; R.folds = [];
        function lane(t, m) { var f = t * (n - 1), i = Math.min(n - 2, Math.floor(f)), u = f - i; return mix(mix(A[i], A[i + 1], u), mix(B[i], B[i + 1], u), (1 - m) / 2); } // m: 1 = edge a, -1 = edge b
        q = normal(L, Math.floor(n * 0.45)); v = o.light || [0.5, 0.87]; if (q[0] * v[0] + q[1] * v[1] > 0) { v = A; A = B; B = v; R.flip = true; } // from here on B is the dark side
        if (!x) { R.shades.push([corner(lane(0, -1.3)), corner(lane(0.02, -0.3)), lane(0.2, -0.25), lane(0.38, -0.5), lane(0.5, -0.78), corner(lane(0.62, -1)), corner(lane(0.5, -1.6))]); R.shades.push([corner(lane(0.42, 1)), lane(0.58, 0.55), lane(0.74, 0.3), lane(0.9, 0.35), corner(lane(1, 0.5)), corner(lane(1, 1.8)), corner(lane(0.6, 1.8))]); R.folds.push({ p: [lane(0.03, -0.1), lane(0.18, -0.05), lane(0.34, -0.2)], w: 0.6, mode: "start" }); R.folds.push({ p: [lane(0.97, 0.1), lane(0.84, 0.05), lane(0.7, 0.18)], w: 0.45, mode: "both" }); }
        return R;
    };
    // PANEL: one hanging half of a coat, a skirt or a cape between two loose edges. a, b = its ends on the belt; da, db = how the edges leave the belt. o.len, o.wind, o.light, o.pipes = number of folds that arrive at the hem
    F.panel = function (a, b, o) {
        var n = o.pipes || 3, R = { ribs: [], folds: [], shades: [] }, da = unit(o.da || [0, 1]), db = unit(o.db || [0, 1]), i, t, d, E = [], H = [], q, lift = o.lift || 0, N = n * 2; o.stiff = o.stiff === undefined ? 0.3 : o.stiff;
        for (i = 0; i <= N; i++) { t = i / N; if (i > 0 && i < N) t += (i % 2 ? 0.10 : -0.08) / N * [1, 2, 3, 1.5][i % 4]; d = unit(mix(da, db, t)); q = F.loose(mix(a, b, t), d, (o.lenA || o.len) + ((o.lenB || o.len) - (o.lenA || o.len)) * t, { wind: o.wind, light: o.light === undefined ? 0.5 : o.light, stiff: o.stiff + (i % 2 ? 0.05 : 0), wave: (o.wave || 0) * (i % 2 ? 1 : 0.6), phase: (o.phase || 0) + t * 0.5, n: 10 }); R.ribs.push(q); E.push(q[q.length - 1]); }
        // the hem: folds that come towards us hang lower, the hollows between them lie higher
        for (i = 0; i <= N; i++) { d = unit(sub(R.ribs[i][10], R.ribs[i][8])); H.push(add(E[i], d, (i % 2 ? 1 : -1) * [1, 0.75, 1.25, 1.1, 0.7, 1.2, 0.9][i % 7] * (o.deep === undefined ? 0.03 : o.deep) * o.len)); } H[0] = corner(H[0]); H[N] = corner(H[N]);
        R.hem = H; R.edgeA = R.ribs[0].slice(0, -1).concat([H[0]]); R.edgeB = R.ribs[N].slice(0, -1).concat([H[N]]); R.p = [corner(a)].concat(R.edgeA.slice(1)).concat(H.slice(1)).concat(R.edgeB.slice(0, -1).reverse()); R.p[R.p.length - 1] = corner(R.p[R.p.length - 1]);
        for (i = 1; i < N; i += 2) { q = R.ribs[i]; R.folds.push({ p: i % 4 == 1 ? [q[1], q[3], q[5], q[6]] : [q[1], q[2], q[3], q[4]], w: 0.55, mode: "start" }); q = R.ribs[i + 1]; if (i + 1 < N) R.folds.push({ p: [H[i + 1], q[8], q[6], q[4]], w: 0.5, mode: "start" });
            // hollows are dark, open to the hem, pointed at the top
            R.shades.push({ p: [corner(R.ribs[i][2]), R.ribs[i][5], R.ribs[i][8], corner(mix(H[i], H[i + 1], 0.35)), corner(add(H[i + 1], d, o.len * 0.2)), corner(mix(R.ribs[i + 1][9], R.ribs[i + 1][10], 0.6)), R.ribs[i + 1][7], R.ribs[i + 1][4]] }); }
        return R;
    };

    // SPACE: where the bones are. All positions as [x, y, z] in units of the picture: x to the right, y down, z towards us.
    function v3(a, b) { return [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; } function l3(q) { return Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2]); } function u3(q) { var l = l3(q) || 1; return [q[0] / l, q[1] / l, q[2] / l]; } function d3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; } function a3(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; } function x3(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    // the middle joint of two bones: on the circle that both lengths allow it goes where "wish" pulls it. A bone never gets longer: too far away means a straight limb
    F.joint = function (a, c, l1, l2, wish) {
        var d = v3(a, c), n = l3(d), e = u3(d), R = l1 + l2, far = n > R * 0.995, x, h, q; if (far) n = R * 0.995; if (n < Math.abs(l1 - l2) * 1.05 + 1) n = Math.abs(l1 - l2) * 1.05 + 1;
        x = (l1 * l1 - l2 * l2 + n * n) / (2 * n); h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); q = a3(wish, e, -d3(wish, e)); q = l3(q) < 1e-4 ? u3(x3(e, [0, 0, 1])) : u3(q);
        return { mid: a3(a3(a, e, x), q, h), end: a3(a, e, n), far: far };
    };
    // ARM: side "R" or "L" = her right or left arm; look = direction her chest points on paper ([0, 0, 1] to us, [1, 0, 0] to the right). at = where the wrist is. o.upper, o.fore = lengths of the bones. o.elbow "low" (falls by its weight, the normal case), "out", "up" or a direction. o.roll = turn of the forearm: 0 palm towards the shoulder, 90 thumb towards the shoulder, 180 back of the hand towards the shoulder; without it 90, and 125 for an arm that hangs. o.wrist = hand bent back (+) or towards the palm (-). o.along = direction of a handle in the hand: the thumb points along it
    F.arm = function (S, at, side, o) {
        o = o || {}; var look = u3(o.look || [0, 0, 1]), upv = [0, -1, 0], right = x3(upv, look), out = side === "R" ? right : [-right[0], -right[1], -right[2]], w = o.elbow || "low", wish, J, R, d, u, inner, m, r, palm, thumb, say = [], t, q;
        if (out[0] * (side === "R" ? -1 : 1) < 0 && look[2] > 0.5) out = [-out[0], -out[1], -out[2]]; // facing us her right arm is on our left
        if (typeof w !== "string") wish = u3(w); else if (w === "up") wish = u3([out[0] * 0.8, -1, out[2] * 0.8]); else if (w === "out") wish = u3([out[0] - look[0] * 0.55, 0.25, out[2] - look[2] * 0.55]); else wish = u3([out[0] * 0.26 - look[0] * 0.55, 1, out[2] * 0.26 - look[2] * 0.55]);
        if (w === "low") { q = u3(v3(S, at)); t = a3(wish, q, -d3(wish, q)); if (d3(t, look) > 0.05 * l3(t) && at[1] > S[1] - o.upper * 0.3 && d3(v3(S, at), look) < o.upper * 0.25) wish = u3([out[0] * 0.3 - look[0], -0.25, out[2] * 0.3 - look[2]]); }
        J = F.joint(S, at, o.upper, o.fore, wish); if (J.far) say.push("the hand is too far away: the arm is stretched and does not reach it");
        d = u3(v3(J.mid, J.end)); u = u3(v3(J.mid, S)); inner = a3(u, d, -d3(u, d)); inner = l3(inner) < 0.12 ? look : u3(inner); // the side of the forearm that looks at the upper arm
        m = side === "R" ? x3(d, inner) : x3(inner, d); r = o.along ? Math.atan2(d3(inner, o.along), -d3(m, o.along)) : (o.roll === undefined ? 90 + 35 * ease(d[1], 0.55, 0.9) : o.roll) * PI / 180; palm = u3([inner[0] * Math.cos(r) + m[0] * Math.sin(r), inner[1] * Math.cos(r) + m[1] * Math.sin(r), inner[2] * Math.cos(r) + m[2] * Math.sin(r)]); thumb = u3([-m[0] * Math.cos(r) + inner[0] * Math.sin(r), -m[1] * Math.cos(r) + inner[1] * Math.sin(r), -m[2] * Math.cos(r) + inner[2] * Math.sin(r)]);
        t = (o.wrist || 0) * PI / 180; q = d; d = u3([q[0] * Math.cos(t) - palm[0] * Math.sin(t), q[1] * Math.cos(t) - palm[1] * Math.sin(t), q[2] * Math.cos(t) - palm[2] * Math.sin(t)]); palm = u3([palm[0] * Math.cos(t) + q[0] * Math.sin(t), palm[1] * Math.cos(t) + q[1] * Math.sin(t), palm[2] * Math.cos(t) + q[2] * Math.sin(t)]);
        if (o.along) { t = Math.atan2(d3(d, o.along), d3(thumb, o.along)); t = Math.max(-0.75, Math.min(0.75, t)); look = d; d = u3([d[0] * Math.cos(t) - thumb[0] * Math.sin(t), d[1] * Math.cos(t) - thumb[1] * Math.sin(t), d[2] * Math.cos(t) - thumb[2] * Math.sin(t)]); thumb = u3([thumb[0] * Math.cos(t) + look[0] * Math.sin(t), thumb[1] * Math.cos(t) + look[1] * Math.sin(t), thumb[2] * Math.cos(t) + look[2] * Math.sin(t)]); if (d3(thumb, o.along) < 0.8) say.push("the hand cannot turn far enough round this handle: turn the handle or move it"); }
        R = { S: S, E: J.mid, W: J.end, d: q, say: say, bend: 180 - Math.acos(Math.max(-1, Math.min(1, d3(u, q)))) * 180 / PI, shown: { upper: Math.sqrt(1 - Math.pow((J.mid[2] - S[2]) / o.upper, 2)), fore: Math.sqrt(1 - Math.pow((J.end[2] - J.mid[2]) / o.fore, 2)) }, front: J.end[2] + J.mid[2] > S[2] + J.mid[2] ? "forearm" : "upper arm" };
        R.hand = { shows: palm[2] > 0.5 ? "palm" : (palm[2] < -0.5 ? "back" : (thumb[2] > 0 ? "thumb side" : "little finger side")), palm: palm, thumb: thumb, points: d, turn: Math.atan2(d[0], -d[1]) * 180 / PI };
        t = thumb[0] * -d[1] + thumb[1] * d[0]; R.hand.thumbIs = Math.abs(t) < 0.35 ? (thumb[2] > 0 ? "towards us" : "away from us") : (t > 0 ? "right of the fingers" : "left of the fingers"); // seen along the fingers
        if (R.E[1] < S[1] - o.upper * 0.35 && R.W[1] > R.E[1] && w === "low") say.push("the elbow is above the shoulder: is that meant?"); if (R.shown.fore < 0.5) say.push("the forearm points at us: draw it short, look into the cuff, hand large"); if (R.shown.upper < 0.5) say.push("the upper arm points at us: short, round shoulder in front"); if (R.bend > 152) say.push("elbow folded more than an arm can (about 150 degrees)");
        return R;
    };
    // LEG: hip, ankle, look = direction of the chest; the knee goes forward and a little out
    F.legs = function (H, at, side, o) { o = o || {}; var look = u3(o.look || [0, 0, 1]), out = side === "R" ? -1 : 1, wish = o.knee || u3([look[0] + out * 0.22 * Math.abs(look[2]), -0.12, look[2]]), J = F.joint(H, at, o.thigh, o.shin, wish), say = []; if (J.far) say.push("the foot is too far away: lower the hips"); return { H: H, K: J.mid, A: J.end, say: say, shown: { thigh: Math.sqrt(1 - Math.pow((J.mid[2] - H[2]) / o.thigh, 2)), shin: Math.sqrt(1 - Math.pow((J.end[2] - J.mid[2]) / o.shin, 2)) } }; };
    // from space onto paper: we look a little down on the figure (eye at the height of the face)
    F.paper = function (p, eye) { eye = eye === undefined ? F.EYE : eye; return [p[0], p[1] + p[2] * eye, p[2]]; };

    // ---- FORMS OF THE BODY: points in space, the outline is what surrounds them on paper
    function hull(P) { // the tightest outline round points
        var Q = P.slice(0), L = [], U = [], i; Q.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
        function side(a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
        for (i = 0; i < Q.length; i++) { while (L.length > 1 && side(L[L.length - 2], L[L.length - 1], Q[i]) <= 0) L.pop(); L.push([Q[i][0], Q[i][1]]); }
        for (i = Q.length - 1; i >= 0; i--) { while (U.length > 1 && side(U[U.length - 2], U[U.length - 1], Q[i]) <= 0) U.pop(); U.push([Q[i][0], Q[i][1]]); }
        L.pop(); U.pop(); return L.concat(U);
    }
    function area(P) { var i, q, a = 0; for (i = 0; i < P.length; i++) { q = P[(i + 1) % P.length]; a += P[i][0] * q[1] - q[0] * P[i][1]; } return Math.abs(a / 2); }
    function union(A, B) { // one outline round two overlapping ones. Edges that lie exactly on each other confuse the walk: then B is moved a hair
        var need = Math.max(area(A), area(B)) * 0.998, k, i, m = [0, 0], Q = B, out; for (i = 0; i < B.length; i++) m = add(m, B[i], 1 / B.length);
        for (k = 0; k < 6; k++) { out = walk(A, Q); if (out && area(out) >= need) return out; Q = []; for (i = 0; i < B.length; i++) Q.push(add(m, turn(sub(B[i], m), 0.004 * (k + 1)), 1 + 0.005 * (k + 1))); }
        return hull(A.concat(B));
    }
    function walk(A, B) { // along one outline, change to the other where they cross
        var T = [A, B], w = 0, i = 0, j, k, cur, out, P, Q, b, c, d, n, u, v, best, hit, w0, i0; for (j = 1; j < A.length; j++) if (A[j][0] < A[i][0]) i = j; for (j = 0; j < B.length; j++) if (B[j][0] < T[w][i][0]) { w = 1; i = j; }
        w0 = w; i0 = i; cur = T[w][i]; out = [cur];
        for (k = 0; k < 500; k++) {
            P = T[w]; Q = T[1 - w]; b = P[(i + 1) % P.length]; best = 2;
            for (j = 0; j < Q.length; j++) { c = Q[j]; d = Q[(j + 1) % Q.length]; n = (b[0] - cur[0]) * (d[1] - c[1]) - (b[1] - cur[1]) * (d[0] - c[0]); if (Math.abs(n) < 1e-9) continue; u = ((c[0] - cur[0]) * (d[1] - c[1]) - (c[1] - cur[1]) * (d[0] - c[0])) / n; v = ((c[0] - cur[0]) * (b[1] - cur[1]) - (c[1] - cur[1]) * (b[0] - cur[0])) / n; if (u > 1e-6 && u <= 1 && v >= 0 && v <= 1 && u < best) { best = u; hit = j; } }
            if (best <= 1) { cur = mix(cur, b, best); w = 1 - w; i = hit; } else { i = (i + 1) % P.length; cur = P[i]; if (w === w0 && i === i0) break; }
            out.push(cur);
        }
        return k < 500 ? out : null;
    }
    function even(P, d) { // no points on top of each other, none missing on long straight sides
        var Q = [P[0]], R = [], i, j, n, a, b; for (i = 1; i < P.length; i++) if (len(sub(P[i], Q[Q.length - 1])) > d) Q.push(P[i]); while (Q.length > 4 && len(sub(Q[0], Q[Q.length - 1])) <= d) Q.pop();
        for (i = 0; i < Q.length; i++) { a = Q[i]; b = Q[(i + 1) % Q.length]; R.push(a); n = Math.floor(len(sub(a, b)) / (d * 4)); if (n > 3) n = 3; for (j = 1; j <= n; j++) R.push(mix(a, b, j / (n + 1))); } return R;
    }
    function ball(p, r) { var P = [], i; for (i = 0; i < 14; i++) P.push([p[0] + r * Math.cos(i * PI / 7), p[1] + r * Math.sin(i * PI / 7)]); return P; }
    function pill(a, ra, b, rb) { return hull(ball(a, ra).concat(ball(b, rb))); }
    F.hull = hull; F.union = union;
    // HAND: a board (the palm) with four chains of three bones and a thumb. Bones bend only towards the palm: [knuckle, middle joint, end joint, spread] in degrees for first, middle, ring and little finger; thumb: its three joints as [along the hand, to the thumb side, in front of the palm]. 1 = wrist to tip of the middle finger
    F.GRIPS = {
        open: { f: [[0, 4, 2, 6], [0, 3, 2, 1], [0, 4, 2, -5], [2, 6, 3, -12]], t: [[0.24, 0.265, 0.05], [0.36, 0.36, 0.06], [0.46, 0.42, 0.06]] },
        flat: { f: [[2, 4, 2, 0], [2, 3, 2, 0], [2, 4, 2, 0], [3, 5, 2, 0]], t: [[0.25, 0.215, 0.05], [0.40, 0.245, 0.05], [0.52, 0.24, 0.05]] },
        relaxed: { f: [[14, 20, 10, 2], [20, 27, 13, 0], [26, 33, 16, -1], [30, 38, 18, -3]], t: [[0.25, 0.205, 0.09], [0.39, 0.22, 0.15], [0.50, 0.195, 0.19]] },
        rest: { f: [[8, 14, 8, 5], [6, 14, 8, 1], [8, 16, 8, -4], [12, 20, 10, -9]], t: [[0.24, 0.24, 0.05], [0.36, 0.31, 0.08], [0.46, 0.35, 0.11]] },
        fist: { f: [[80, 98, 58, 0], [82, 99, 58, 0], [84, 100, 58, 0], [86, 100, 58, 0]], t: [[0.23, 0.205, 0.13], [0.36, 0.175, 0.265], [0.42, 0.055, 0.295]] },
        point: { f: [[4, 5, 3, 1], [80, 99, 58, 0], [84, 100, 58, 0], [86, 100, 58, 0]], t: [[0.24, 0.20, 0.13], [0.37, 0.14, 0.255], [0.42, 0.02, 0.285]] },
        two: { f: [[3, 4, 2, 9], [3, 4, 2, -7], [82, 100, 58, 0], [84, 100, 58, 0]], t: [[0.24, 0.19, 0.14], [0.35, 0.10, 0.27], [0.39, -0.03, 0.29]] },
        grip: { f: [[48, 74, 40, 0], [50, 74, 40, 0], [52, 74, 40, 0], [54, 74, 40, 0]], t: [[0.24, 0.205, 0.13], [0.36, 0.165, 0.26], [0.43, 0.065, 0.33]] },
        pinch: { f: [[48, 54, 22, -2], [26, 34, 16, 0], [18, 26, 12, -3], [12, 20, 10, -8]], t: [[0.24, 0.215, 0.12], [0.37, 0.205, 0.245], [0.48, 0.155, 0.345]] },
        "thumb up": { f: [[80, 98, 58, 0], [82, 99, 58, 0], [84, 100, 58, 0], [86, 100, 58, 0]], t: [[0.21, 0.245, 0.06], [0.27, 0.39, 0.07], [0.27, 0.52, 0.05]] }
    };
    // h = hand of an arm (points, palm, thumb), at = wrist on paper, L = length of the hand on paper. Gives its parts from far to near: { p, dark, root, folds, nail }
    F.hand = function (h, at, L, grip, eye) {
        var G = typeof grip === "string" ? F.GRIPS[grip] || F.GRIPS.relaxed : (grip || F.GRIPS.relaxed), K = [[0.485, 0.152, 0.43, 0.052], [0.505, 0.051, 0.48, 0.054], [0.485, -0.051, 0.445, 0.051], [0.445, -0.148, 0.345, 0.045]], B = [[-0.12, 0.12, 0.06], [0.02, 0.13, 0.062], [0.18, 0.18, 0.07], [0.34, 0.203, 0.06], [0.46, 0.200, 0.048]], N = ["First finger", "Middle finger", "Ring finger", "Little finger"], P = [], X = [], i, j, k, a, s, q, z, r, d, w, n, base; e = eye === undefined ? F.EYE : eye;
        var e; function H(q) { var p = a3(a3(a3([0, 0, 0], h.points, q[0] * L), h.thumb, q[1] * L), h.palm, q[2] * L), g = F.paper(p, e); return [at[0] + g[0], at[1] + g[1], p[2]]; }
        function dir(q) { return a3(a3(a3([0, 0, 0], h.points, q[0]), h.thumb, q[1]), h.palm, q[2]); } function toUs(q) { var v = dir(q); return v[2] - v[1] * e; }
        function chain(q, r) { var o = pill(H(q[0]), r[0] * L, H(q[1]), r[1] * L); o = union(o, pill(H(q[1]), r[1] * L * 0.985, H(q[2]), r[2] * L)); return even(union(o, pill(H(q[2]), r[2] * L * 0.985, H(q[3]), r[3] * L)), 0.017 * L); }
        for (i = 0; i < B.length; i++) for (s = -1; s < 2; s += 2) { X.push(H([B[i][0], s * B[i][1], 0])); X.push(H([B[i][0], s * B[i][1] * 0.84, B[i][2]])); X.push(H([B[i][0], s * B[i][1] * 0.84, -B[i][2]])); }
        for (i = 0; i < 4; i++) for (s = -1; s < 2; s++) X.push(H([K[i][0] + (s ? 0.012 : 0.034), K[i][1] + s * K[i][3] * 0.85, -0.012])); q = [0.10, 0.115, 0.02]; d = G.t[0]; X = X.concat(ball(H(q), 0.078 * L)).concat(ball(H([q[0] + (d[0] - q[0]) * 0.42, q[1] + (d[1] - q[1]) * 0.42, q[2] + (d[2] - q[2]) * 0.42]), 0.069 * L));
        base = H([0.30, 0, 0])[2]; P.push({ n: "Palm", z: base, p: even(hull(X), 0.03 * L), folds: [] });
        for (i = 0; i < 4; i++) {
            k = K[i]; s = G.f[i][3] * PI / 180; a = 0; q = [[k[0], k[1], 0]]; r = k[3]; z = 0; w = { n: N[i], folds: [] };
            for (j = 0; j < 3; j++) { a += G.f[i][j] * PI / 180; d = [Math.cos(s) * Math.cos(a), Math.sin(s) * Math.cos(a), Math.sin(a)]; n = k[2] * [0.46, 0.30, 0.17][j]; q.push([q[j][0] + d[0] * n, q[j][1] + d[1] * n, q[j][2] + d[2] * n]); }
            for (j = 1; j < 3; j++) { // folds where a joint bends and its inner side looks at us
                n = 0; for (var m = 0; m <= j; m++) n += G.f[i][m]; n = (n - G.f[i][j] / 2) * PI / 180; d = [-Math.sin(n) * Math.cos(s), -Math.sin(n) * Math.sin(s), Math.cos(n)]; if (G.f[i][j] > 30 && toUs(d) > 0.25) { z = [q[j][0] + d[0] * r * 0.5, q[j][1] + d[1] * r * 0.5, q[j][2] + d[2] * r * 0.5]; w.folds.push([H([z[0], z[1] - r * 0.7, z[2]]), H([z[0] + d[0] * r * 0.2, z[1], z[2] + d[2] * r * 0.2]), H([z[0], z[1] + r * 0.7, z[2]])]); }
            }
            w.p = chain(q, [r, r * 0.95, r * 0.88, r * 0.74]); w.z = (H(q[1])[2] + H(q[2])[2] + H(q[3])[2]) / 3; if (Math.abs(w.z - base) < 0.05 * L) w.z = base + 0.001 * (i + 1);
            if (w.z > base) w.root = pill(H([k[0] - 0.10, k[1] * 0.96, 0]), r * 0.80 * L, H([k[0] + 0.015, k[1], 0]), r * 0.80 * L);
            d = [Math.sin(a) * Math.cos(s), Math.sin(a) * Math.sin(s), -Math.cos(a)]; if (toUs(d) > 0.42) { n = [Math.cos(s) * Math.cos(a), Math.sin(s) * Math.cos(a), Math.sin(a)]; z = a3(q[3], d, r * 0.5); m = []; for (j = 0; j < 8; j++) { s = j * PI / 4; m.push(H(a3([z[0], z[1] + Math.cos(s) * r * 0.46, z[2]], n, Math.sin(s) * r * (Math.sin(s) > 0 ? 0.62 : 0.78)))); } w.nail = m; }
            P.push(w);
        }
        q = [[0.10, 0.115, 0.02]].concat(G.t); w = { n: "Thumb", folds: [], p: chain(q, [0.078, 0.062, 0.052, 0.040]), z: (H(q[1])[2] + H(q[2])[2] + H(q[3])[2]) / 3 }; if (Math.abs(w.z - base) < 0.075 * L) w.z = base + 0.01; d = G.t[0]; if (w.z > base) w.root = pill(H([0.098, 0.080, 0.02]), 0.093 * L, H([0.10 + (d[0] - 0.10) * 0.45, 0.085 + (d[1] - 0.115) * 0.45, 0.02 + (d[2] - 0.02) * 0.45]), 0.075 * L); P.push(w);
        P.sort(function (x, y) { return x.z - y.z; }); k = H([0.42, 0, 0.13])[2]; for (i = 0; i < P.length; i++) P[i].front = P[i].z > k; for (i = 0; i < P.length && P[i].n !== "Palm"; i++) P[i].dark = true;
        if (toUs([0, 0, 1]) > 0.45) { P[i].folds.push([H([0.43, 0.17, 0.05]), H([0.34, 0.07, 0.06]), H([0.20, 0.015, 0.06]), H([0.05, 0.0, 0.05])]); if (G.f[2][0] < 40) P[i].folds.push([H([0.36, 0.15, 0.05]), H([0.325, 0.0, 0.06]), H([0.37, -0.16, 0.05])]); }
        return P;
    };
    // FOOT: flat when it can stand; a high ankle lifts the heel; a straight front leg lands on its heel; the ankle bends from 12 degrees (stretched) to 118; nothing goes through the ground. toe = degrees the toes point down (+) or up (-), only if wanted. S = along the shin, B = front of the shin, T = to the toes, U = to the sole, N = across
    F.foot = function (H, K, A, face, toe) {
        var S = u3(v3(K, A)), T1 = u3(v3(H, K)), q = a3(face, S, -d3(face, S)), b = a3(T1, S, -d3(T1, S)), bend = Math.acos(Math.max(-1, Math.min(1, d3(T1, S)))) * 180 / PI, w = ease(bend, 10, 40), h = -A[1], f, t, T, U, B, i, c, s, low;
        if (l3(q) < 0.12) w = 1; else if (l3(b) < 0.05) w = 0; q = u3(q); b = u3(b); B = u3([q[0] * (1 - w) + b[0] * w, q[1] * (1 - w) + b[1] * w, q[2] * (1 - w) + b[2] * w]); if (h < 76 && toe === undefined && S[1] > 0.55 && !(h > 58 && d3(v3(H, A), face) > 120 && bend < 26)) return { S: S, B: B, T: u3([face[0], 0, face[2]]), U: [0, 1, 0], N: x3(u3([face[0], 0, face[2]]), [0, 1, 0]), bend: 90 }; // it stands
        f = toe !== undefined ? toe : (h > 58 && h < 100 && d3(v3(H, A), face) > 120 && bend < 26 ? -Math.min(30, (h - 54) * 2) : (h < 76 ? 0 : (h < 135 ? 60 - Math.acos(Math.min(1, h / 109.8)) * 180 / PI : 28))); f *= PI / 180;
        T = [face[0] * Math.cos(f), Math.sin(f), face[2] * Math.cos(f)]; t = Math.atan2(d3(T, B), d3(T, S)) * 180 / PI; if (t < -60) t += 360; t = Math.max(12, Math.min(118, t)); if (toe === undefined && h >= 135) t = 66; // in the air it hangs relaxed
        for (i = 0; i < 40; i++) { c = Math.cos(t * PI / 180); s = Math.sin(t * PI / 180); T = a3([S[0] * c, S[1] * c, S[2] * c], B, s); U = a3([S[0] * s, S[1] * s, S[2] * s], B, -c); if (h < 135 && U[1] > (h < 76 ? 0.3 : 0.7)) U = u3(a3([0, 1, 0], T, -T[1])); low = A[1] + Math.max(T[1] * 100 + U[1] * 50, T[1] * -34 + U[1] * 55, T[1] * 70 + U[1] * 55, T[1] * 92 + U[1] * 36); if (low < 5 || t <= 12) break; t -= 3; }
        return { S: S, B: B, T: T, U: U, N: x3(T, U), bend: t };
    };
    // the shoe on it. o.up = how high its shaft goes (55 = ankle to ground), o.wide = half its width at the top. Gives outline, top (the near half of its opening), line of the sole, sole (when it looks at us), folds at the ankle
    F.boot = function (a, o) {
        o = o || {}; var f = a.foot, on = a.on, up = o.up || 40, wide = o.wide || 23, X = [], i, j, s, q, n2 = x3(f.S, f.B), t0 = Math.atan2(n2[2] - n2[1] * F.EYE, f.B[2] - f.B[1] * F.EYE), R = { folds: [] }, sh, top = [], A = a.A, run = [], best = [], SO = [[-34, 7], [-29, 15], [-12, 19], [20, 17], [50, 24], [70, 25], [89, 18], [101, 8]], UP = [[-30, 11, 26], [-15, 17, 8], [0, 18, -6], [20, 16, 6], [46, 17, 25], [70, 16, 32], [92, 9, 41]], ring = [];
        function at(x, v, u) { return on(a3(a3(a3(A, f.T, x), f.N, v), f.U, u)); } function round(s, r, t) { return on(a3(a3(a3(A, f.S, s), f.B, r * Math.cos(t)), n2, r * Math.sin(t))); }
        for (i = 0; i < SO.length; i++) for (s = -1; s < 2; s += 2) { X.push(at(SO[i][0], s * SO[i][1], 55)); X.push(at(SO[i][0], s * SO[i][1] * 1.02, 46)); } for (i = 0; i < UP.length; i++) for (s = -1; s < 2; s += 2) X.push(at(UP[i][0], s * UP[i][1], UP[i][2])); X.push(at(104, 0, 52)); X.push(at(103, 0, 44));
        sh = []; for (i = 0; i < 12; i++) { sh.push(round(8, 17, i * PI / 6)); sh.push(round(-8, 19, i * PI / 6)); if (up > 50) sh.push(round(-up * 0.55, (19 + wide) / 2 + 1, i * PI / 6)); } q = sub(round(-up, wide, t0), round(-up, 0, 0)); for (i = 0; i < 7; i++) top.push(add(round(-up, wide, t0 + (i - 3) * PI / 6), q, 0.62 * (1 - Math.cos((i - 3) * PI / 6)))); // the rim: a flat curve, not the whole ellipse, or its ends look like horns
       
        sh = hull(sh.concat([top[0], top[6]])); for (i = 0; i < sh.length; i++) { q = sh[i]; s = sh[(i + 1) % sh.length]; if ((q[0] === top[0][0] && s[0] === top[6][0] && q[1] === top[0][1]) || (q[0] === top[6][0] && s[0] === top[0][0] && q[1] === top[6][1])) { X.k = [i, q[0] === top[0][0] && q[1] === top[0][1]]; break; } }
        if (X.k) { q = top.slice(1, 6); if (!X.k[1]) q.reverse(); sh = sh.slice(0, X.k[0] + 1).concat(q).concat(sh.slice(X.k[0] + 1)); }
        i = len(sub(at(0, 0, 0), at(0, 0, 10))) + len(sub(at(0, 0, 0), at(10, 0, 0))); R.outline = even(union(hull(X), sh), Math.max(0.6, i * 0.14)); for (i = 0; i < R.outline.length; i++) for (j = 0; j < 7; j += 6) if (len(sub(R.outline[i], top[j])) < 0.02) R.outline[i] = corner(R.outline[i]); R.top = top;
        for (i = 0; i < SO.length; i++) ring.push([SO[i][0], SO[i][1]]); ring.push([104, 0]); for (i = SO.length - 1; i >= 0; i--) ring.push([SO[i][0], -SO[i][1]]);
        for (i = 0; i < ring.length * 2; i++) { q = ring[i % ring.length]; s = a3(a3([0, 0, 0], f.T, (q[0] - 34) / 70), f.N, q[1] / 25); if (s[2] - s[1] * F.EYE > 0.04 && run.length < ring.length) { q = at(q[0], q[1], 45); run.push([q[0], q[1]]); } else { if (run.length > best.length) best = run; run = []; } } if (run.length > best.length) best = run; R.line = best.length > 2 ? best : null;
        if (f.U[2] - f.U[1] * F.EYE > 0.15) { X = []; for (i = 0; i < ring.length; i++) X.push(at(ring[i][0], ring[i][1], 55)); R.sole = even(hull(X), 1); }
        for (j = 0; j < 2; j++) { q = []; for (i = 0; i < 7; i++) { s = t0 + (i - 3) * PI / 7; if (Math.cos(s) > 0.1) { n = round(-3 - j * 11, 19.5, s); q.push([n[0], n[1]]); } } var n; if (q.length > 2) R.folds.push(j ? q.slice(0, -1) : q.slice(1)); }
        return R;
    };

    // POSE: a whole figure from a few words. Body measures of an adult, 1000 = her height: [to her side, height above the ground, to the front]
    F.BODY = { top: 1000, chin: 853, neck: 828, shoulder: [92, 772, 0], pit: [70, 700, 0], line: [40, 820, 0], waist: 625, hip: [47, 545, 0], outerHip: [80, 590, 0], crotch: 505, upper: 126, fore: 116, thigh: 248, shin: 245, ankle: 55, foot: 105 };
    // where a wrist can be, for the right hand: [side, height, front, elbow, roll, wrist]. The left hand is the mirror image. "knee" = on the knee of its side, wherever that is
    F.HANDS = { side: [112, 534, 14], hip: [102, 634, 2, "out", 118], belt: [30, 628, 96], chest: [46, 726, 124], chin: [30, 800, 112], mouth: [44, 838, 118], wave: [160, 730, 40], up: [130, 1000, 26], out: [330, 768, 4], forward: [64, 766, 238], cross: [-30, 690, 118, "low", 90], back: [14, 640, -92, "out", 150], head: [70, 906, -40, "up"], ear: [92, 846, 40] };
    // where an ankle can be: [side, height, front]
    F.FEET = { stand: [47, 55, 0], apart: [120, 55, 0], front: [47, 66, 210], back: [47, 118, -230], lift: [47, 330, 105], kneel: [52, 40, -200], sit: [55, 55, 215] };
    // P: look = where the chest points in degrees (0 to us, 45 half to the right, 90 right, -90 left, 180 away), lean = trunk forward, tilt = trunk to the right of the picture, twist = shoulders against the hips, hips = their height (otherwise as high as the legs allow), hands { R: "wave", L: "hip" or [side, height, front] }, elbow, roll, wrist { R: ..., L: ... }, feet { R: "stand", L: "front" or [side, height, front] }, head { turn, nod }, wind, build { broad, legs, head }: 1 = a slim adult; an old heavy man about 1.25, .93, 1.08, a child .92, .76, 1.4
    // o: x = middle, ground = y of the ground, height = height of the standing figure, eye
    F.build = function (br, lg) { var B = {}, i; for (i in F.BODY) if (F.BODY.hasOwnProperty(i)) B[i] = F.BODY[i]; B.shoulder = [B.shoulder[0] * br, B.shoulder[1], 0]; B.pit = [B.pit[0] * br, B.pit[1], 0]; B.line = [B.line[0] * (0.5 + br * 0.5), B.line[1], 0]; B.hip = [B.hip[0] * br, B.hip[1], 0]; B.outerHip = [B.outerHip[0] * br, B.outerHip[1], 0]; B.thigh *= lg; B.shin *= lg; B.upper *= Math.sqrt(lg); B.fore *= Math.sqrt(lg); return B; };
    F.pose = function (P, o) {
        var bu = P.build || {}, br = bu.broad || 1, lg = bu.legs || 1, hd = bu.head || 1, k = o.height / 1000, B = F.build(br, lg), yaw = (P.look || 0) * PI / 180, ln = (P.lean || 0) * PI / 180, tl = (P.tilt || 0) * PI / 180, tw = (P.twist || 0) * PI / 180, R = { arm: {}, leg: {}, say: [], k: k, look: P.look || 0, wind: P.wind || [0, 0] }, i, s, q, a, hu, d, m, h, S, W, side, foot = {}, xs = [], len2;
        function dir(y) { return { r: [-Math.cos(y), Math.sin(y)], f: [Math.sin(y), Math.cos(y)] }; } // to her right and to her front, as [x, z]
        var D0 = dir(yaw), D1 = dir(yaw + tw);
        function world(r, u, f, D) { return [r * D.r[0] + f * D.f[0], -u, r * D.r[1] + f * D.f[1]]; }
        // feet first, then the hips as high as both legs allow
        for (i = 0; i < 2; i++) { side = i ? "L" : "R"; s = i ? -1 : 1; q = P.feet && P.feet[side] ? P.feet[side] : "stand"; if (typeof q === "string") q = F.FEET[q] || F.FEET.stand; foot[side] = [q[0] * s * br, q[1], q[2] * lg]; }
        var name = (P.feet ? P.feet.R + " " + P.feet.L : ""), low = P.hips || (/sit/.test(name) ? 57 + 248 * lg : (/kneel/.test(name) ? 44 + 248 * lg : 0)); hu = low || B.hip[1] * Math.max(1, lg); if (!low) for (side in foot) { d = Math.pow(foot[side][0] - (side === "R" ? B.hip[0] : -B.hip[0]), 2) + Math.pow(foot[side][2], 2); m = Math.pow((B.thigh + B.shin) * 0.992, 2); hu = Math.min(hu, foot[side][1] + Math.sqrt(Math.max(100, m - d))); }
        function trunk(r, u, f) { var v = u - B.hip[1], a = v * Math.cos(ln) - f * Math.sin(ln), b = v * Math.sin(ln) + f * Math.cos(ln), p = world(r, 0, b, v > 60 ? D1 : D0), x = p[0], c = Math.cos(tl), n = Math.sin(tl); return [x * c + a * n, -(hu + a * c - x * n), p[2]]; }
        function on(p) { var e = F.paper(p, o.eye); return [o.x + e[0] * k, o.ground + e[1] * k, p[2] * k]; }
        function arrow(p, q) { var a = on(p), b = on(q); return unit([b[0] - a[0], b[1] - a[1]]); }
        R.trunk = trunk; R.on = on; R.hipHeight = hu;
        var chest = trunk(0, 720, 0), look3 = u3(v3(trunk(0, 720, 0), trunk(0, 720, 50)));
        for (i = 0; i < 2; i++) {
            side = i ? "L" : "R"; s = i ? -1 : 1; S = [world(B.hip[0] * s, 0, 0, D0)[0], -hu, world(B.hip[0] * s, 0, 0, D0)[2]]; W = world(foot[side][0], foot[side][1], foot[side][2], D0); a = F.legs(S, W, side, { thigh: B.thigh, shin: B.shin, look: [D0.f[0], 0, D0.f[1]], knee: P.knee ? P.knee[side] : (P.feet && P.feet[side] === "kneel" ? u3([D0.f[0] * 0.5, 1, D0.f[1] * 0.5]) : undefined) });
            a.J = [on(a.H), on(a.K), on(a.A)]; q = world(B.outerHip[0] * s, 0, 0, D0); a.top = on([q[0], -hu - 45, q[2]]); a.pit = on([0, -hu + 40, 0]); a.body = arrow(S, [0, -hu, 0]); a.behind = a.K[2] + a.A[2] < 0; a.toe = arrow([W[0], W[1], W[2]], [W[0] + D0.f[0] * 60, W[1] + 34, W[2] + D0.f[1] * 60]); a.foot = F.foot(a.H, a.K, a.A, [D0.f[0], 0, D0.f[1]], P.toe ? P.toe[side] : undefined); a.on = on; R.leg[side] = a; xs.push(W[0]);
        }
        // a thing in one or both hands: P.hold = { a, b, R, L }: its handle runs from a to b (places like those of the hands), R and L = where along it each hand holds (0 = a, 1 = b); the thumbs point to b. R.hold.at(t) = places on it, also beyond b (a blade)
        var held, grab; if (P.hold) { grab = { a: trunk(P.hold.a[0], P.hold.a[1], P.hold.a[2]), b: trunk(P.hold.b[0], P.hold.b[1], P.hold.b[2]) }; grab.d = u3(v3(grab.a, grab.b)); R.hold = { at: function (t) { var p = on(a3(grab.a, v3(grab.a, grab.b), t)); return [p[0], p[1]]; } }; }
        for (i = 0; i < 2; i++) {
            side = i ? "L" : "R"; s = i ? -1 : 1; q = P.hands && P.hands[side] ? P.hands[side] : "side"; h = q === "knee"; if (typeof q === "string") { q = F.HANDS[q] || F.HANDS.side; if (br !== 1) q = [Math.abs(q[0]) > 50 ? q[0] * br : q[0], q[1], q[2] > 20 ? q[2] + (br - 1) * 50 : q[2], q[3], q[4], q[5]]; }
            S = trunk(B.shoulder[0] * s, B.shoulder[1] + (q[1] > 860 ? Math.min(28, (q[1] - 860) * 0.25) : 0), 0); // a raised arm takes the shoulder with it
            W = h ? a3(R.leg[side].K, [-D0.f[0] * 70, -30, -D0.f[1] * 70], 1) : trunk(q[0] * s, q[1], q[2]); if (!h && !(P.hands && P.hands[side] instanceof Object)) { m = l3(v3(S, W)); a = (B.upper + B.fore) * 0.985; if (m > a) W = a3(S, v3(S, W), a / m); } m = { upper: B.upper, fore: B.fore, look: look3, elbow: P.elbow && P.elbow[side] ? P.elbow[side] : q[3], roll: P.roll && P.roll[side] !== undefined ? P.roll[side] : q[4], wrist: P.wrist && P.wrist[side] !== undefined ? P.wrist[side] : q[5] }; held = P.hold && P.hold[side] !== undefined; if (held) { m.along = grab.d; m.roll = undefined; m.wrist = P.wrist ? P.wrist[side] : undefined; m.elbow = P.elbow ? P.elbow[side] : undefined; h = a3(grab.a, v3(grab.a, grab.b), P.hold[side]); W = h; }
            a = F.arm(S, W, side, m); if (held) for (d = 0; d < 6; d++) { W = a3(a3(h, a.hand.points, -40), a.hand.palm, -13); a = F.arm(S, W, side, m); } h = q === F.HANDS.knee;
            a.J = [on(a.S), on(a.E), on(a.W)]; a.top = on(trunk(B.line[0] * s, B.line[1], 0)); a.pit = on(trunk(B.pit[0] * s, B.pit[1], 0)); a.body = arrow(S, chest); a.down = arrow(chest, trunk(0, 620, 0)); a.z = a.d[2]; a.behind = (a.E[2] + a.W[2]) / 2 < chest[2] - 26; a.hand.len = 100 * k * (0.7 + hd * 0.3) * Math.sqrt(lg); a.held = !!held; a.grip = P.grip && P.grip[side] ? P.grip[side] : (held ? "grip" : ({ wave: "open", up: "open", hip: "rest", knee: "rest", cross: "rest", out: "flat", forward: "flat", head: "rest" }[P.hands ? P.hands[side] : ""] || "relaxed")); a.hand.at = add(a.J[2], unit([a.d[0], a.d[1] + a.d[2] * F.EYE]), 10 * k); R.arm[side] = a;
            for (h = 0; h < R.arm[side].say.length; h++) R.say.push(side + " arm: " + R.arm[side].say[h]); for (h = 0; h < R.leg[side].say.length; h++) R.say.push(side + " leg: " + R.leg[side].say[h]);
        }
        // head and neck
        q = P.head || {}; R.neck = { p: on(trunk(0, B.neck - 6, 4)), d: arrow(trunk(0, 760, 0), trunk(0, 860, 6)) }; h = (yaw + tw) * 180 / PI + (q.turn || 0); R.head = { c: on(trunk(0, 853 + 73 * hd, 10 + (q.nod || 0) * 0.5)), turn: h, d: turn(R.neck.d, 0), nod: q.nod || 0, r: 62 * k * hd };
        // the head is a ball with a jaw. R.head.at(a, v): a = degrees from the middle of the face to its left ear (the right side of the picture when she faces us), v = 0 chin, 1 top of the skull; .seen = this place looks at us
        var U3 = u3(v3(trunk(0, 760, 0), trunk(0, 860, 6))), F3, S3, C3 = trunk(0, 853 + 73 * hd, 8 + (q.nod || 0) * 0.5); U3 = u3([U3[0] * 0.6, U3[1] * 0.6 - 0.4, U3[2] * 0.6]); F3 = [Math.sin(h * PI / 180), 0, Math.cos(h * PI / 180)]; F3 = u3(a3(F3, U3, -d3(F3, U3)));
        a = (q.nod || 0) * PI / 180; m = F3; F3 = a3([m[0] * Math.cos(a), m[1] * Math.cos(a), m[2] * Math.cos(a)], U3, -Math.sin(a)); U3 = a3([U3[0] * Math.cos(a), U3[1] * Math.cos(a), U3[2] * Math.cos(a)], m, Math.sin(a)); S3 = x3(F3, U3); a = (q.tilt || 0) * PI / 180; m = U3; U3 = a3([m[0] * Math.cos(a), m[1] * Math.cos(a), m[2] * Math.cos(a)], S3, Math.sin(a)); S3 = x3(F3, U3);
        R.head.at = function (a, v, out) {
            var t = a * PI / 180, y0 = v; if (v < 0) v = 0; else if (v > 1) v = 1; var up2 = v >= 0.55 ? Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.55) / 0.455, 2))) : 1, w = v >= 0.55 ? up2 : 0.30 + 0.70 * Math.pow(v / 0.55, 0.46), z = Math.cos(t) > 0 ? (v >= 0.55 ? up2 : 0.88 + 0.12 * v / 0.55) * 60 : (v >= 0.45 ? up2 : Math.pow(v / 0.45, 0.8)) * 66, e = out || 0, p, y;
            p = a3(a3(a3(C3, U3, (y0 - 0.5) * 147 * hd), S3, Math.sin(t) * (54 * w * hd + e)), F3, Math.cos(t) * (z * hd + e)); y = on(p); y = [y[0], y[1]]; p = a3(a3([0, 0, 0], S3, Math.sin(t)), F3, Math.cos(t)); if (v > 0.75) p = a3(p, U3, (v - 0.75) * 3); y.seen = p[2] - p[1] * (o.eye === undefined ? F.EYE : o.eye) > 0.04; return y;
        };
        // a list of [a, v, out] on the head as points; what would lie on the far side ends at the outline (beard, hair line, mask, glasses)
        R.head.on = function (L) { var Q = [], i, h = R.head.turn, a, p; while (h > 180) h -= 360; while (h < -180) h += 360; for (i = 0; i < L.length; i++) { a = Math.max(-90 - h, Math.min(90 - h, L[i][0])); p = R.head.at(a, L[i][1], L[i][2]); Q.push(L[i][3] ? [p[0], p[1], 1] : [p[0], p[1]]); } return Q; };
        R.head.shape = function () { var X = [], i, j, n; for (i = 0; i < 30; i++) for (j = 0; j < 27; j++) X.push(R.head.at(i * 12, j < 16 ? j * 0.04 : 0.60 + 0.40 * Math.sin((j - 15) * PI / 22))); X = hull(X); n = hull([R.head.at(0, 0.335, 14), R.head.at(0, 0.32, 13), R.head.at(-8, 0.50, -4), R.head.at(8, 0.50, -4), R.head.at(-10, 0.27, -4), R.head.at(10, 0.27, -4)]); return even(union(X, n), 7 * k); };
        // everything of the skull above height v, o pushed outwards: the mass of the hair
        R.head.cap = function (v, out) { var X = [], i, j; for (i = 0; i < 30; i++) for (j = 0; j < 12; j++) X.push(R.head.at(i * 12, v + (0.999 - v) * Math.sin(j * PI / 22), (out || 0) * (1 - 0.3 * j / 11))); X.push(add(R.head.at(0, 1), unit(sub(R.head.at(0, 1), R.head.at(0, 0.6))), (out || 0) * k)); return even(hull(X), 7 * k); };
        // the neck goes from the pit of the throat up behind the jaw
        R.neck.shape = function () { var X = [], i, t, b = trunk(0, 800, -4), d2 = u3(v3(trunk(0, 780, 0), trunk(0, 840, 0))), c = a3(a3(C3, U3, -44 * hd), F3, -16 * hd), nw = 0.5 + br * 0.5, p, q2; for (i = 0; i < 12; i++) { t = i * PI / 6; p = a3(a3(b, S3, Math.cos(t) * 25 * nw), F3, Math.sin(t) * 24 * nw); q2 = a3(a3(c, S3, Math.cos(t) * 23 * nw), F3, Math.sin(t) * 22 * nw); X.push(on(p)); X.push(on(q2)); } return even(hull(X), 4 * k); };
        // rings of the trunk: [height, half width, half depth]
        d = [[826, 34, 28], [814, 50, 33], [800, 68, 39], [780, 84, 44], [728, 84, 54], [670, 70, 50], [625, 62, 46], [580, 74, 52], [528, 78, 54]]; if (br !== 1) for (i = 0; i < d.length; i++) { a = d[i][0] > 812 ? 0.5 + br * 0.5 : br; d[i] = [d[i][0], d[i][1] * a, d[i][2] * a * (br > 1 && d[i][0] < 700 ? 0.8 + br * 0.2 : 1)]; } R.rings = []; R.wide = 0.35 + br * 0.65;
        for (i = 0; i < d.length; i++) { a = d[i][0] > 640 ? yaw + tw : yaw; len2 = Math.sqrt(Math.pow(d[i][1] * Math.cos(a), 2) + Math.pow(d[i][2] * Math.sin(a), 2)); R.rings.push({ c: on(trunk(0, d[i][0], 0)), r: len2 * k, d: arrow(trunk(0, d[i][0] - 25, 0), trunk(0, d[i][0] + 25, 0)), u: d[i][0] }); }
        // a place on the trunk. u = neck, shoulders, chest, ribs, waist, belt, hips or a height; a = degrees round the body from the middle of her chest to her left (the right side of the picture when she faces us); .seen = it looks at us. R.side(u, -1 .. 1) = from the left to the right outline in the picture
        var RN = d; function ringAt(u) { var i, e; if (typeof u === "string") u = { neck: 815, shoulders: 780, chest: 728, ribs: 670, waist: 625, belt: 592, hips: 528 }[u] || 728; for (i = 0; i < RN.length - 2 && RN[i + 1][0] > u; i++) { } e = Math.max(0, Math.min(1, (RN[i][0] - u) / (RN[i][0] - RN[i + 1][0]))); return [u, RN[i][1] + (RN[i + 1][1] - RN[i][1]) * e, RN[i][2] + (RN[i + 1][2] - RN[i][2]) * e]; }
        R.skin = function (u, a, out) { var g = ringAt(u), t = a * PI / 180, e = out || 0, p = on(trunk(-(g[1] + e) * Math.sin(t), g[0], (g[2] + e) * Math.cos(t))), n = world(-Math.sin(t) / g[1], 0, Math.cos(t) / g[2], g[0] > 640 ? D1 : D0); p = [p[0], p[1]]; p.seen = n[2] > 0; return p; };
        R.side = function (u, m) { var g = ringAt(u), a = g[0] > 640 ? yaw + tw : yaw, r = Math.sqrt(Math.pow(g[1] * Math.cos(a), 2) + Math.pow(g[2] * Math.sin(a), 2)) * k, c = on(trunk(0, g[0], 0)), d = arrow(trunk(0, g[0] - 25, 0), trunk(0, g[0] + 25, 0)); return add(c, [-d[1], d[0]], r * m); };
        // what is drawn first and what last
        q = ["R", "L"]; q.sort(function (x, y) { return R.arm[x].E[2] + R.arm[x].W[2] - R.arm[y].E[2] - R.arm[y].W[2]; }); m = ["R", "L"]; m.sort(function (x, y) { return R.leg[x].H[2] * 2 + R.leg[x].K[2] + R.leg[x].A[2] - R.leg[y].H[2] * 2 - R.leg[y].K[2] - R.leg[y].A[2]; }); R.arms = q; R.legs = m; R.raised = {}; R.fromBehind = D0.f[1] < -0.17;
        function atFace(a) { var j, t, p, n = R.neck.p, g = R.head.c, best = 1e9; for (j = 0; j < 4; j++) { p = add(a.J[2], unit(a.hand.points), j * 33 * k); for (t = 0; t < 3; t++) best = Math.min(best, len(sub(p, mix(n, g, t / 2)))); } return best < 92 * k; } // a hand in front of neck or head
        for (i = 0; i < 2; i++) { a = R.leg[m[i]]; R.raised[m[i]] = a.K[2] - a.H[2] > 110 || a.H[1] - a.K[1] > -120; } h = Math.abs(D0.f[0]) < 0.2 ? m[0] : (D0.f[0] > 0 ? "L" : "R"); if (R.fromBehind) h = D0.f[0] > 0 ? "R" : "L"; side = h === "R" ? "L" : "R"; // h = the far side
        R.order = ["what flies behind her"]; for (i = 0; i < 2; i++) if (R.arm[q[i]].behind) R.order.push("arm " + q[i]); if (R.fromBehind) R.order.push("coat " + h, "coat " + side); else R.order.push("back of the coat");
        R.order.push("leg " + m[0], "hips"); if (!R.fromBehind) R.order.push("coat " + h); R.order.push("leg " + m[1]); if (R.fromBehind) R.order.push("back of the coat"); else R.order.push("coat " + side); R.order.push("trunk", "belt");
        for (i = 0; i < 2; i++) if (!R.arm[q[i]].behind && !atFace(R.arm[q[i]])) R.order.push("arm " + q[i]); R.order.push("neck in its scarf", "head"); for (i = 0; i < 2; i++) if (!R.arm[q[i]].behind && atFace(R.arm[q[i]])) R.order.push("arm " + q[i]);
        if (P.hold) { R.order.push("what she holds"); for (i = 0; i < 2; i++) if (P.hold[q[i]] !== undefined) R.order.push("fingers " + q[i]); }
        // does she stand? the middle of the body must be above the feet
        a = (trunk(0, 720, 0)[0] * 0.55 + chest[0] * 0.05) ; m = [Math.min(xs[0], xs[1]) - 45 - Math.abs(D0.f[0]) * 30, Math.max(xs[0], xs[1]) + 45 + Math.abs(D0.f[0]) * 30]; R.balance = low ? "rests" : (a < m[0] ? "falls to the left" : (a > m[1] ? "falls to the right" : "stands")); if (/falls/.test(R.balance)) R.say.push("balance: she " + R.balance + " unless she is moving that way");
        return R;
    };
    // the same in words, for whoever draws
    F.tell = function (R) {
        var L = [], n = ["R", "L"], i, a, t, h; function w(d) { var x = Math.abs(d[0]) < 0.35 ? "" : (d[0] > 0 ? "right" : "left"), y = Math.abs(d[1]) < 0.35 ? "" : (d[1] > 0 ? "down" : "up"); return y + (x && y ? "-" : "") + x || "at us or away"; }
        for (i = 0; i < 2; i++) {
            a = R.arm[n[i]]; t = unit(sub(a.J[1], a.J[0])); h = a.hand;
            L.push(n[i] + " arm: upper arm " + w(t) + " (" + Math.round(a.shown.upper * 100) + " % of its length seen), forearm " + w(unit([a.d[0], a.d[1]])) + (a.d[2] > 0.45 ? " and towards us" : (a.d[2] < -0.45 ? " and away" : "")) + " (" + Math.round(a.shown.fore * 100) + " %), elbow bent " + Math.round(a.bend) + " degrees, " + (a.behind ? "arm behind the body" : a.front + " in front"));
            L.push("   hand: we see " + (h.shows === "palm" || h.shows === "back" ? "the " + h.shows : "it from the " + h.shows) + ", thumb " + h.thumbIs + ", fingers point " + w(unit([h.points[0], h.points[1]])) + "; cuff: " + (a.d[2] - a.d[1] * F.EYE > 0.1 ? "we look into it, its edge curves back to the elbow" : "closed to us, its edge curves towards the hand"));
        }
        for (i = 0; i < 2; i++) { a = R.leg[n[i]]; L.push(n[i] + " leg: thigh " + Math.round(a.shown.thigh * 100) + " %, shin " + Math.round(a.shown.shin * 100) + " % seen, " + (a.behind ? "the far or back leg" : "the near or front leg")); }
        L.push("hips " + Math.round(R.hipHeight / F.BODY.hip[1] * 100) + " % of their standing height; " + R.balance); L.push("from far to near: " + R.order.join(", ") + (R.raised.R || R.raised.L ? " (the coat lies on a raised thigh and falls beside it)" : "")); for (i = 0; i < R.say.length; i++) L.push("LOOK " + R.say[i]); return L;
    };
    return F;
})();
