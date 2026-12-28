// Characters that are built from joints. ai.mjs puts this file behind engine.jsx, so everything here can be used in every drawing.jsx.
// piece(): one part that can move later, on a layer of its own. The list of pieces with joint and parent goes to parts.json: that is what an animator (or an animation script) needs.
var CHAR = [];
// o: joint [x,y] = the point it turns round, parent = name of the piece it hangs on, set + is = one of several versions (set "mouth", is "smile"), rest: true = the version that is seen
function piece(name, o, fn) {
    var p = { name: name, joint: B(o.joint || [0, 0]), parent: o.parent || null, set: o.set || null, is: o.is || null, rest: !o.set || !!o.rest, T: T, fn: fn }, i, l;
    for (i = 0; i < CHAR.length; i++) if (CHAR[i].name == name) throw new Error('there are two pieces called "' + name + '"');
    CHAR.push(p); if (RUN.poses) return null; // the pose test draws them later, several times
    l = layer(name, fn); if (!p.rest) l.visible = false; return l;
}
function sideName(s) { return s == "left" ? " L" : " R"; } // L = the left side of the picture

// ---------------------------------------------------------------- the pose test
function chain(p, pose, deep) { // the turn of a piece with everything it hangs on
    var a = (pose.turn && pose.turn[p.name]) || 0, r = a * Math.PI / 180, C = Math.cos(r), S = Math.sin(r), j = p.joint, m = [C, S, -S, C, j[0] - C * j[0] + S * j[1], j[1] - S * j[0] - C * j[1]], i;
    if (p.parent && deep < 12) for (i = 0; i < CHAR.length; i++) if (CHAR[i].name == p.parent) return mul(chain(CHAR[i], pose, deep + 1), m);
    return m;
}
function hangs(p, on, deep) { var i; if (p.name == on || p.parent == on) return true; if (!p.parent || deep > 12) return false; for (i = 0; i < CHAR.length; i++) if (CHAR[i].name == p.parent) return hangs(CHAR[i], on, deep + 1); return false; }
function drawPoses() {
    var n, i, p, L, g, pose, cols = RUN.cols || 4, w = RUN.cell[0], h = RUN.cell[1], z = RUN.zoom, at;
    RUN.posing = true;
    board({ name: RUN.boardName + " - pose test", width: w * cols, height: h * Math.ceil(RUN.poses.length / cols) });
    layer("Ground", function (G) { box(G, "Ground", 0, 0, BOARD.width, BOARD.height, 0, "#F2EFEA"); });
    for (n = 0; n < RUN.poses.length; n++) {
        pose = RUN.poses[n]; at = [w * (n % cols), h * Math.floor(n / cols)];
        L = layer(pose.name || "Pose " + (n + 1)); if (RUN.clip) { L = L.groupItems.add(); L.name = "Window"; }
        for (i = 0; i < CHAR.length; i++) {
            p = CHAR[i]; if (RUN.only && !hangs(p, RUN.only, 0)) continue; if (p.set ? ((pose.look && pose.look[p.set] !== undefined) ? pose.look[p.set] !== p.is : !p.rest) : false) continue;
            var old = T; T = mul([z, 0, 0, z, at[0] - RUN.from[0] * z, at[1] - RUN.from[1] * z], mul(chain(p, pose, 0), p.T));
            g = L.groupItems.add(); g.name = p.name; (function (q, c) { guard(q.name, function () { q.fn(c); }); })(p, g); T = old;
        }
        if (RUN.clip) { box(L, "Mask", at[0], at[1], w, h, 0, null).clipping = true; L.clipped = true; L = L.parent; }
        text(L, "Name", pose.name || "", at[0] + 14, at[1] + 10, { size: 22, fill: "#6B6470" });
    }
}

// ---------------------------------------------------------------- proportions
// Joints of a standing figure from the front, arms a little away from the body. heads = height in heads: 3 cute, 4 to 5 child or cartoon, 6 anime, 7 to 7.5 natural, 8 heroic
// o: height, heads, x (middle), top, shoulders and hips (1 = normal width), arms (angle from straight down, 42)
function skeleton(o) {
    var H = o.height || 1700, n = o.heads || 6, u = H / n, x = o.x === undefined ? BOARD.width / 2 : o.x, y = o.top === undefined ? (BOARD.height - H) / 2 : o.top, small = Math.max(0, 5.5 - n), a = (o.arms === undefined ? 42 : o.arms) * Math.PI / 180;
    var sw = u * (0.49 - small * 0.045) * (o.shoulders || 1), hw = u * (0.2 - small * 0.01) * (o.hips || 1), hip = y + H * (0.485 + small * 0.045), ank = y + H * 0.925, up = H * (0.142 - small * 0.01), lo = H * (0.13 - small * 0.01), s = { unit: u, middle: x, crown: y, chin: y + u, eyes: y + u * (0.56 + small * 0.02), sole: y + H };
    s.nose = y + u * 0.79; s.mouth = y + u * 0.875; s.neck = [x, y + u * 0.97]; s.waist = [x, y + u + (hip - y - u) * 0.72];
    // all on the left side of the picture; both() mirrors them
    s.shoulder = [x - sw, y + u * (1.4 - small * 0.05)]; s.elbow = [s.shoulder[0] - Math.sin(a) * up, s.shoulder[1] + Math.cos(a) * up]; s.wrist = [s.elbow[0] - Math.sin(a * 1.06) * lo, s.elbow[1] + Math.cos(a * 1.06) * lo];
    s.hip = [x - hw, hip]; s.knee = [x - hw * 1.75, hip + (ank - hip) * 0.545]; s.ankle = [x - hw * 2.1, ank]; s.pupils = u * 0.268; // distance between the pupils
    return s;
}

// ---------------------------------------------------------------- arms and legs with closed joints
function unit(a, b) { var d = dist({ x: a[0], y: a[1] }, { x: b[0], y: b[1] }) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; }
function show(p) { return p.x.toFixed(2) + "," + p.y.toFixed(2) + (p.c ? "*" : ""); }
function arc(c, a, b, away, n) { // round cap from a to b on the side "away" of the point c
    var r0 = Math.sqrt((a.x - c[0]) * (a.x - c[0]) + (a.y - c[1]) * (a.y - c[1])), r1 = Math.sqrt((b.x - c[0]) * (b.x - c[0]) + (b.y - c[1]) * (b.y - c[1])), w0 = Math.atan2(a.y - c[1], a.x - c[0]), w1 = Math.atan2(b.y - c[1], b.x - c[0]), d = w1 - w0, i, out = [], t, r, m;
    while (d > Math.PI * 2) d -= Math.PI * 2; while (d < 0) d += Math.PI * 2; m = w0 + d / 2; if (Math.cos(m) * away[0] + Math.sin(m) * away[1] < 0) d -= Math.PI * 2;
    for (i = 1; i < n; i++) { t = i / n; r = r0 + (r1 - r0) * t; out.push({ x: c[0] + r * Math.cos(w0 + d * t), y: c[1] + r * Math.sin(w0 + d * t), c: false }); }
    return out;
}
// a simple outline for limb(): widths at the root, the middle and the end. A sleeve or trouser leg with character is better written by hand, this is the start
function tube(a, b, c, w0, w1, w2) {
    var u = unit(a, b), v = unit(b, c), m = [u[0] + v[0], u[1] + v[1]], l = Math.sqrt(m[0] * m[0] + m[1] * m[1]) || 1, q = function (p, d, w) { return (p[0] - d[1] * w).toFixed(1) + "," + (p[1] + d[0] * w).toFixed(1); }; m = [m[0] / l, m[1] / l];
    var h0 = [a[0] + u[0] * w0 * 0.25, a[1] + u[1] * w0 * 0.25], A = [q(h0, u, w0 / 2), q(b, m, w1 / 2), q(c, v, w2 / 2) + "*"], Z = [q(c, v, -w2 / 2) + "*", q(b, m, -w1 / 2), q(h0, u, -w0 / 2)];
    return A.concat(Z).join(" ");
}
// An arm or a leg as ONE outline, cut into two pieces at the elbow or knee. The black outline of both lies under the colour of both: so the joint stays closed at every angle.
// limb("arm", side, {pts, root, middle, end, fill, line, width, inside, parent, round})
// pts: starts at the outer side of the root, runs down to the end and back up to the inner side of the root. The root stays open, no line runs across the body
// round: radius of a round shoulder that belongs to the body and does not turn. Names: "Upper arm L", "Lower arm L", with " line" behind them for the outlines
function limb(kind, side, o) {
    var X = sideName(side), P = clean(points(o.pts), false), up = "Upper " + kind + X, lo = "Lower " + kind + X, a = unit(o.root, o.middle), b = unit(o.middle, o.end), d = [a[0] + b[0], a[1] + b[1]], i, k0 = -1, k1 = -1, s = [], A, Z, U, D, t, w = (o.width || 5) * 2, rest = o.parent || "Body";
    function cross(p, q, sp, sq) { t = sp / (sp - sq); return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, c: false }; }
    for (i = 0; i < P.length; i++) s.push((P[i].x - o.middle[0]) * d[0] + (P[i].y - o.middle[1]) * d[1]);
    for (i = 1; i < P.length; i++) { if (k0 < 0 && s[i - 1] < 0 && s[i] >= 0) k0 = i; if (s[i - 1] >= 0 && s[i] < 0) k1 = i; }
    if (k0 < 0 || k1 < 0) throw new Error("the outline of the " + kind + " does not run past its middle joint and back: start and end it at the root");
    A = cross(P[k0 - 1], P[k0], s[k0 - 1], s[k0]); Z = cross(P[k1 - 1], P[k1], s[k1 - 1], s[k1]);
    U = P.slice(0, k0).concat([A], arc(o.middle, A, Z, d, 6), [Z], P.slice(k1)); D = [A].concat(P.slice(k0, k1), [Z], arc(o.middle, Z, A, [-d[0], -d[1]], 6));
    var us = [], ds = [], cap = [], e = P[P.length - 1], f = P[0]; for (i = 0; i < U.length; i++) us.push(show(U[i])); for (i = 0; i < D.length; i++) ds.push(show(D[i]));
    var ar = arc(o.root, e, f, [-a[0], -a[1]], 5), most = o.round ? o.round - w * 0.75 : 1e9, out = o.root[0] < BOARD.width / 2 ? -1 : 1;
    for (i = 0; i < ar.length; i++) { t = Math.sqrt((ar[i].x - o.root[0]) * (ar[i].x - o.root[0]) + (ar[i].y - o.root[1]) * (ar[i].y - o.root[1])); if (t > most) { ar[i].x = o.root[0] + (ar[i].x - o.root[0]) * most / t; ar[i].y = o.root[1] + (ar[i].y - o.root[1]) * most / t; } cap.push(show(ar[i])); }
    if (o.outward) out = o.outward;
    if (o.round) piece((kind == "arm" ? "Shoulder" : "Hip") + X, { joint: o.root, parent: rest }, function (c) { oval(c, "Round", o.root[0], o.root[1], o.round, o.round, o.fill);
        var q = [], k, g; for (k = 0; k <= 8; k++) { g = (-98 + k * 23.4) * Math.PI / 180; q.push((o.root[0] + out * Math.cos(g) * o.round).toFixed(1) + "," + (o.root[1] + Math.sin(g) * o.round).toFixed(1)); } line(c, "Outer line", q.join(" "), o.line, w / 2); });
    piece(up + " line", { joint: o.root, parent: up }, function (c) { line(c, "Outline", us.join(" "), o.line, w); });
    piece(lo + " line", { joint: o.middle, parent: lo }, function (c) { shape(c, "Outline", ds.join(" "), o.line, { line: o.line, width: w }); });
    piece(up, { joint: o.root, parent: rest }, function (c) { part(c, "Upper " + kind, us.concat(cap).join(" "), { fill: o.fill, inside: o.inside || function () { } }); });
    piece(lo, { joint: o.middle, parent: up }, function (c) { part(c, "Lower " + kind, ds.join(" "), { fill: o.fill, inside: o.inside || function () { } }); });
}

// ---------------------------------------------------------------- hands
// hand(side, {at: wrist, from: elbow, size: width of the wrist, skin, dark, line, width, rest}) gives four versions: "relaxed", "open", "fist", "point". Drawn with x = side of the thumb, y = away from the arm
function hand(side, o) {
    var X = sideName(side), d = unit(o.from, o.at), z = (o.size || 52) / 52, lw = (o.width || 4) / z, dk = o.dark, sk = o.skin, ln = o.line, kinds = ["relaxed", "open", "fist", "point"], i, rest = o.rest || "relaxed", t = o.thumb === -1 ? -1 : 1;
    // matrix: y runs along the arm; the thumb lies towards the body when the arm hangs down
    var m = [t * d[1] * z, -t * d[0] * z, d[0] * z, d[1] * z, o.at[0], o.at[1]], F = { fill: sk, line: ln, width: lw };
    function sh(c, y) { shape(c, "Shadow of the sleeve", "-44,-24* 44,-24* 40," + (y - 2) + " 0," + (y + 4) + " -42," + (y - 1), dk); }
    function finger(c, n, x, y, l, w, a, dark) { place({ around: [x, y], turn: a }, function () { part(c, n, (x - w / 2) + "," + (y - 8) + " " + (x - w / 2) + "," + (y + l - w * 0.7) + " " + (x - w * 0.3) + "," + (y + l - 2) + " " + (x + w * 0.3) + "," + (y + l - 2) + " " + (x + w / 2) + "," + (y + l - w * 0.7) + " " + (x + w / 2) + "," + (y - 8), { fill: dark ? dk : sk, line: ln, width: lw, noLine: false }); }); }
    var draw = {
        relaxed: function (c) {
            part(c, "Ring finger", "-0.4,73.1 0.7,86.6 2.1,96.4 6.3,107.1 11.9,118.1 14,128 11.8,133.5 7.5,133.2 3.6,128.7 -0.8,120.6 -5.3,107 -6.6,95.3* -8.2,79*", { fill: dk, line: ln, width: lw, tips: true });
            part(c, "Middle finger", "-6.6,148.4 -2.4,159.4 1.7,161.1 5,155.7 6.4,146.6 3.8,134.3 1.7,123.8 -2.3,110 -5.6,98.4* -7.3,84.5*", { fill: dk, line: ln, width: lw, tips: true });
            part(c, "Palm", "-27.6,-19.8* -29,-1.4 -29.7,8.5 -31.9,38.1 -31.9,58 -33.9,75.6 -32.4,84.9 -29,95 -25.9,110.1 -26,120 -22.3,138 -20.8,151.6 -19.1,162.3 -16.5,165.3 -12.1,164.3 -7,158.9 -5.4,149 -6.4,137.7 -7.9,119.2 -4.9,102 2.2,86.1 7.2,75.7 11.9,66.5 17.2,60* 22.6,64.7 25.4,75 28.1,85.7 33,95.7 39.1,103.1 43,103.8 46.3,99.6 47,91.9 47.3,79.8 45.3,64.2 44,49.3 44.8,36.7 43.4,26.7 36.8,12.3 32.8,4.1 28.9,-4.3 16.5,-22.2*", { fill: sk, line: ln, width: lw, inside: function (g) { sh(g, 14); shape(g, "Shade", "9,52* 3,62 0,76 -4,90 -6,106* 4,96 14,72 22,66*", dk); } });
        },
        open: function (c) {
            finger(c, "Little finger", -27, 62, 46, 15, 16, 0); finger(c, "Ring finger", -10, 66, 60, 16, 5, 0); finger(c, "Middle finger", 8, 66, 66, 16.5, -4, 0); finger(c, "First finger", 26, 62, 58, 16, -13, 0);
            part(c, "Palm", "-25,-20* 25,-20* 29,6 37,26 37,52 33,68* 16,72 0,73 -18,72 -35,66* -37,46 -34,22 -28,4", { fill: sk, line: ln, width: lw, inside: function (g) { sh(g, 8); pen(g, "Line of the palm", "30,30 12,40 -4,62", dk, 4, "both"); } });
            shape(c, "Joins the fingers", "-33,58 -31,69* -18,77 0,78 16,77 31,68* 34,56 0,50", sk);
            part(c, "Thumb", "26,2* 40,14 56,34 64,54 60,62 51,60 40,46 28,38*", { fill: sk, line: ln, width: lw }); shape(c, "Joins the thumb", "20,4 29,8 34,20 30,34 18,34", sk);
        },
        fist: function (c) {
            part(c, "Back of the hand", "-26,-18* 26,-18* 30,8 36,26 36,50 30,60 -30,60 -36,48 -35,24 -29,8", { fill: sk, line: ln, width: lw, inside: function (g) { sh(g, 6); } });
            var k, L = [4, 0, 1, 5]; for (k = 0; k < 4; k++) (function (x, n, j) { part(c, "Finger " + (j + 1), (x + 1) + ",36 " + (x + 4) + ",28 " + (x + 13) + ",28 " + (x + 16) + ",36 " + (x + 16.5) + "," + (64 - n) + " " + (x + 12) + "," + (74 - n) + " " + (x + 5) + "," + (74 - n) + " " + (x + 0.5) + "," + (64 - n), { fill: sk, line: ln, width: lw * 0.9, inside: function (g) { shape(g, "Shade", "-60," + (62 - n) + "* 60," + (62 - n) + "* 60,90* -60,90*", dk); } }); })(-34 + 17 * k, L[k], k);
            part(c, "Thumb", "30,14* 40,24 43,38 34,52 18,60 5,59 3,50 12,45 20,38 22,24", { fill: sk, line: ln, width: lw });
        },
        point: function (c) {
            finger(c, "First finger", 25, 56, 72, 16.5, -3, 0);
            part(c, "Back of the hand", "-26,-18* 26,-18* 30,8 36,26 35,58* 16,60 -30,60 -36,48 -35,24 -29,8", { fill: sk, line: ln, width: lw, inside: function (g) { sh(g, 6); } }); shape(c, "Joins the finger", "18,50 33,50 33,62 18,62", sk);
            var k, L = [5, 1, 2]; for (k = 0; k < 3; k++) (function (x, n, j) { part(c, "Finger " + (j + 2), (x + 1) + ",36 " + (x + 4) + ",28 " + (x + 13) + ",28 " + (x + 16) + ",36 " + (x + 16.5) + "," + (62 - n) + " " + (x + 12) + "," + (72 - n) + " " + (x + 5) + "," + (72 - n) + " " + (x + 0.5) + "," + (62 - n), { fill: sk, line: ln, width: lw * 0.9, inside: function (g) { shape(g, "Shade", "-60," + (60 - n) + "* 60," + (60 - n) + "* 60,90* -60,90*", dk); } }); })(-34 + 17 * k, L[k], k);
            part(c, "Thumb", "28,12* 37,22 38,34 28,46 12,52 1,50 0,42 9,38 17,31 20,20", { fill: sk, line: ln, width: lw });
        }
    };
    for (i = 0; i < 4; i++) (function (k) { piece("Hand " + k + X, { joint: o.at, parent: o.parent || "Lower arm" + X, set: "hand" + X, is: k, rest: k == rest }, function (c) { under(m, function () { draw[k](c); }); }); })(kinds[i]);
}

// ---------------------------------------------------------------- face
// eyes({at: [middle x, height of the pupils], gap: distance of the pupils, kind, iris, skin, line, ...}) : whites, iris and lashes, and lids "half" and "closed" on top
// kind "anime": long eye with a heavy upper lash; "round": big cartoon eye; "dot": a dark dot, closed = a small curve
// lids: "half", "closed", "happy" (closed with laughter)
// wing: 0 to 1 = long outer corner of the lash (0 for most boys and men), size 1 = natural, tall, wide, tilt (degrees, outer end up), lash (weight), lower: false = no lower lashes, crease colour, shine
function eyes(o) {
    var x = o.at[0], y = o.at[1], g = o.gap / 2, s = o.gap / 81.2 * (o.size || 1), wd = s * (o.wide || 1), ta = s * (o.tall || 1), lw = o.lash || 1, ink = o.line || "#120B0A", par = o.parent || "Head", kind = o.kind || "anime", ir = o.iris || "#8A5515", wing = o.wing === undefined ? 1 : o.wing, dkI = o.irisDark || "#3A2310", cr = o.crease || "#7A4F3E", lid = o.lid || o.skin;
    // one eye, drawn round 0,0 = pupil, outer corner at -28; the other one is the mirror image
    function pair(c, fn) { both(function (side) { group(c, "Eye " + side, function (e) { under([wd, 0, 0, ta, x - g, y], function () { place({ turn: o.tilt || 0 }, function () { fn(e, side); }); }); }); }, x); }
    var J = { joint: [x, y], parent: par };
    function P(name, more, fn) { piece(name, { joint: J.joint, parent: par, set: more ? "lids" : null, is: more || null }, function (c) { pair(c, fn); }); }
    if (kind == "dot") {
        piece("Eyes", { joint: J.joint, parent: par, set: "lids", is: "open", rest: true }, function (c) { pair(c, function (e, side) { oval(e, "Dot", 0, 0, 10, 14, ink); oval(e, "Light", side == "left" ? -3 : 3, -5, 3.2, 4, "#FFFFFF"); }); });
        P("Lids closed", "closed", function (e) { pen(e, "Closed", "-15,1 -6,8 6,8 15,1", ink, 6 * lw, "both"); }); P("Lids happy", "happy", function (e) { pen(e, "Happy", "-15,6 -6,-4 6,-4 15,6", ink, 6 * lw, "both"); }); return;
    }
    var R = kind == "round", white = R ? "-22,2 -18,-18 0,-26 18,-18 22,2 17,18 0,25 -17,18" : "-19.6,-4 -9.4,-7.7 2.6,-7.7 11.6,-2.6 16.6,4 10.6,9 0.6,12 -8.4,10.5 -14.4,6.4";
    P("Eyes white", null, function (e) { shape(e, "White", white, "#FFFFFF", R ? { line: ink, width: 3.4 * lw } : null); if (!R) shape(e, "Shade under the lid", "-19.6,-4 -9.4,-7.7 2.6,-7.7 11.6,-2.6 15,2* 4,-3.4 -8,-3.6", o.whiteDark || "#D9DCE6"); });
    P("Iris", null, function (e, side) { var L = side == "left" ? -1 : 1, r = R ? 12.5 : 10.6; oval(e, "Iris", 0, R ? 2 : 1, r, R ? 14 : 11, ir); shape(e, "Iris dark", (-r) + ",0 " + (-r * 0.75) + "," + (R ? -9 : -7.4) + " 0," + (R ? -12 : -10) + " " + (r * 0.75) + "," + (R ? -9 : -7.4) + " " + r + ",0 0,2.6", dkI); oval(e, "Pupil", 0, 1.4, R ? 6 : 4.6, R ? 7 : 5, "#16131A"); oval(e, "Light", 4.6 * L, R ? -5 : -3, R ? 3.6 : 2.4, R ? 4 : 2.6, "#FFFFFF"); pen(e, "Reflection", "-4,7.6 0,8.8 4,7.6", o.shine || "#D9A95C", 1.8, "both"); });
    P("Lashes", null, function (e) {
        if (R) { pen(e, "Upper lash", "-25,-6 -18,-20 0,-28 18,-20 24,-7", ink, 7 * lw, "both"); return; }
        shape(e, "Upper lash", (-21 - 7.4 * wing) + "," + (-5 - 1.5 * wing) + "* -19.4,-9 -9.4,-11 0.6," + (-10.5 - (lw - 1) * 4) + " 8.6,-7 14.1,-2 18.1,4* 12.1,-0.5 2.6,-5.5 -9.4,-6 -16.9,-4.5 -18.4,-2 -14.9,6* -19.9,1.5 -22.9,-3.5", ink);
        if (o.lower !== false) { pen(e, "Lower line", "-13,9 -6,12.4 3,13 11,9.6", o.lowerLine || "#5B4038", 2, "both"); pen(e, "Lower lash", "-14,7.6 -17,10.6 -19.6,11.6", ink, 1.8, "start"); }
        if (o.creases !== false) pen(e, "Crease", "-8.4,-14 2.6,-14.4 10.6,-11.6 17.4,-6.6", cr, 2.2, "both");
    });
    var cover = R ? "-26,2 -21,-21 0,-30 21,-21 26,2 20,21 0,29 -20,21" : "-31,-9 -21,-16 -4,-19 12,-14 22,-3 20,9 7,15 -9,15 -23,10 -30,1";
    P("Lids half", "half", function (e) { shape(e, "Lid", R ? "-26,2 -21,-21 0,-30 21,-21 26,2* 12,-1 -12,-1" : "-31,-9 -21,-16 -4,-19 12,-14 22,-3* 21,4* 11,1.5 -3,0 -17,-1 -28,-4", lid); pen(e, "Lash", R ? "-25,2 -12,-1 12,-1 25,2" : "-30,-6.5 -17,-1.5 -2,0 11,1.5 21,5", ink, (R ? 5 : 6) * lw, "long"); if (!R) pen(e, "Crease", "-13,-11 -1,-10.5 11,-7", cr, 1.8, "both"); });
    P("Lids closed", "closed", function (e) { shape(e, "Lid", cover, lid); if (R) pen(e, "Lash", "-23,2 -12,10 0,12 12,10 23,2", ink, 5.4 * lw, "long"); else { pen(e, "Lash", "-29,-3 -17,5 -2,8.5 11,6 20,1", ink, 5.4 * lw, "long"); if (wing > 0.5) pen(e, "Outer lash", "-20,3 -24,7.5 -29,9.5", ink, 2.6, "start"); pen(e, "Crease", "-14,-7 -2,-5 12,-5", cr, 1.8, "both"); } });
    P("Lids happy", "happy", function (e) { shape(e, "Lid", cover, lid); pen(e, "Lash", R ? "-23,8 -12,-5 0,-9 12,-5 23,8" : "-26,7 -15,-3 -1,-6.5 11,-2.6 20,7", ink, 6 * lw, "long"); });
}
// brows({at, gap, y, colour, weight, tilt: degrees, inner end down = stern}) : one piece per side, so they can act
function brows(o) { var s = o.gap / 81.2 * (o.size || 1), g = o.gap / 2; both(function (side) { piece("Brow" + sideName(side), { joint: [o.at[0] - g, o.at[1]], parent: o.parent || "Head" }, function (c) { under([s, 0, 0, s, o.at[0] - g, o.at[1]], function () { place({ turn: o.tilt || 0 }, function () { pen(c, "Brow", "-23,1 -10,-4 4,-4 16,0 23,4", o.colour, 6 * (o.weight || 1), "both"); }); }); }); }, o.at[0]); }
// nose({at, size: distance of the pupils, kind: "soft" (shade and nostrils), "line", "dot", dark, line})
function nose(o) {
    var s = o.size / 81.2 * (o.scale || 1);
    piece("Nose", { joint: o.at, parent: o.parent || "Head" }, function (c) { under([s, 0, 0, s, o.at[0], o.at[1]], function () {
        if (o.kind == "dot") { oval(c, "Nose", 0, 0, 7, 5, o.dark); return; }
        if (o.kind == "line") { pen(c, "Nose", "-6,-14 -9,0 -4,4 5,3", o.line, 4, "both"); return; }
        shape(c, "Shade", "-9.4,-1.7 -8,-2.8 -6,-3.1 -3.8,-2.2 -1.5,-1.4 1.1,-1.5 3.4,-2.1 5.8,-2.7 8,-1.9 9.5,-0.2 8,2.3 4.8,4.8 2.1,6.2 0,6.6 -2.1,6.2 -4.7,4.7 -7.4,2", o.dark);
        pen(c, "Nostril left", "-7.7,-1.7 -5.4,-0.7 -3,1", o.line, 1.9, "both"); pen(c, "Nostril right", "3.2,0.8 5.4,-0.6 7.6,-1.4", o.line, 1.9, "both");
        if (o.bridge) pen(c, "Bridge", "-9,-36 -7,-24 -8,-12", o.dark, 2.2, "both");
    }); });
}
// mouth({at, size: distance of the pupils, lip, lipDark, line, inside, teeth, tongue, rest, lips: false = without lip shades}) : "calm", "smile", "sad", "small" (oh), "talk" (ah), "wide" (ee), "laugh", "shout"
function mouth(o) {
    var s = o.size / 81.2 * (o.scale || 1), ln = o.line || "#230C0A", inn = o.inside || "#4A1216", te = o.teeth || "#FFFFFF", to = o.tongue || "#B4545A", up = o.lip, lo = o.lipLow || o.lipDark, rest = o.rest || "calm", lips = o.lips !== false, k, V;
    function lower(c, y, w) { if (!lips) return; shape(c, "Lower lip", (-w) + "," + y + "* " + (-w * 0.5) + "," + (y - 0.4) + " " + (w * 0.5) + "," + (y - 0.4) + " " + w + "," + y + "* " + (w * 0.7) + "," + (y + 2.6) + " 0," + (y + 4.2) + " " + (-w * 0.7) + "," + (y + 2.6), lo); }
    function upper(c, y) { if (lips) shape(c, "Upper lip", "-15.6," + (y - 0.6) + "* -10,-" + (1.6 - y) + " -3.8,-" + (2.4 - y) + " 0.4,-" + (1.9 - y) + " 4.7,-" + (2.4 - y) + " 10.6,-" + (1.8 - y) + " 15.7," + (y - 0.5) + "* 7.8," + (y + 0.8) + " 0," + (y + 1.4) + " -7,"+ (y + 0.8), up); }
    function hole(c, pts, teeth, tongue) { part(c, "Open", pts, { fill: inn, line: ln, width: 2.8, inside: function (g) { if (tongue) shape(g, "Tongue", tongue, to); if (teeth) shape(g, "Teeth", teeth, te); } }); }
    V = {
        calm: function (c) { upper(c, 0); shape(c, "Left", "-19.7,1 -18.7,0* -10,-0.7 -2.6,-0.1* -2.1,0.2 -2.6,0.6* -10,1 -18.7,2*", ln); shape(c, "Right", "19.7,1 18.7,0* 10,-0.7 2.6,-0.1* 2.1,0.2 2.6,0.6* 10,1 18.7,2*", ln); lower(c, 10, 8); },
        smile: function (c) { upper(c, 1.6); pen(c, "Smile", "-21,-3.4 -12,2.4 0,4.2 12,2.4 21,-3.4", ln, 3.2, "long"); pen(c, "Corner left", "-22.4,-6 -21.6,-3 -19.6,-1.4", ln, 1.8, "both"); pen(c, "Corner right", "22.4,-6 21.6,-3 19.6,-1.4", ln, 1.8, "both"); lower(c, 11.4, 8); },
        sad: function (c) { pen(c, "Sad", "-16,4.6 -8,0.4 0,-0.8 8,0.4 16,4.6", ln, 3, "long"); lower(c, 9.6, 7); },
        small: function (c) { hole(c, "-6.4,3 -4.6,-3.4 0,-5.2 4.6,-3.4 6.4,3 4.4,9.4 0,11.2 -4.4,9.4", null, "-6,7 0,4.6 6,7 6,14* -6,14*"); lower(c, 15, 5.6); },
        talk: function (c) { hole(c, "-14,-1.4* -6,-3.6 0,-2.8 6,-3.6 14,-1.4* 10.6,7.6 4.6,12 -4.6,12 -10.6,7.6", "-16,-6* 16,-6* 11,1.4 0,2.2 -11,1.4", "-11,11 0,5.6 11,11 9,18* -9,18*"); lower(c, 16, 6.4); },
        wide: function (c) { hole(c, "-19,-1.6* -8,-3 0,-2.4 8,-3 19,-1.6* 15,4.6 6,7.4 -6,7.4 -15,4.6", "-20,-6* 20,-6* 15,2.6 0,3.6 -15,2.6", null); lower(c, 12, 7.4); },
        laugh: function (c) { hole(c, "-21,-5* -9,-2.6 0,-2 9,-2.6 21,-5* 16.6,8.6 7,16.4 -7,16.4 -16.6,8.6", "-24,-9* 24,-9* 17,2.2 0,4 -17,2.2", "-13,15 0,8 13,15 11,24* -11,24*"); lower(c, 20.4, 6.6); },
        shout: function (c) { hole(c, "-16,-3* -8,-6.4 0,-5 8,-6.4 16,-3* 14.6,8 8,16 0,17.6 -8,16 -14.6,8", "-18,-9* 18,-9* 13.6,0.4 0,1.8 -13.6,0.4", "-12,15 0,8.6 12,15 10,24* -10,24*"); lower(c, 21.4, 6.4); }
    };
    for (k in V) if (V.hasOwnProperty(k)) (function (n) { piece("Mouth " + n, { joint: o.at, parent: o.parent || "Head", set: "mouth", is: n, rest: n == rest }, function (c) { under([s, 0, 0, s, o.at[0], o.at[1]], function () { V[n](c); }); }); })(k);
}

// ---------------------------------------------------------------- hair, strand by strand
// One hair strand, drawn the way hair works: it leaves the root, bends, and ends in one point.
// path: "x,y,w x,y,w ... x,y,0" = the middle of the strand from root to tip with its width there. Colour, shade, shine and ink all follow this form.
// o: fill, shadeFill, shineFill, ink (width), line, shade: "left" | "right" | [side, how much of the width, from, to], shine: [[from, to], ...] places along the strand (0 root, 1 tip), open: how far the ink needs to become full, only: "shadow" (the silhouette)
function strandForm(path) {
    var q = path.replace(/^\s+|\s+$/g, "").split(/\s+/), P = [], S = [], i, j, k, t, n = 4, a, b, c, d, L = 0, f = {};
    for (i = 0; i < q.length; i++) { k = q[i].split(","); if (k.length != 3) throw new Error('"' + q[i] + '" is not x,y,width'); P.push([Number(k[0]), Number(k[1]), Number(k[2])]); }
    function cr(a, b, c, d, t) { return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }
    for (i = 0; i < P.length - 1; i++) for (j = 0; j < n; j++) {
        a = P[Math.max(0, i - 1)]; b = P[i]; c = P[i + 1]; d = P[Math.min(P.length - 1, i + 2)]; t = j / n;
        S.push([cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t), i == P.length - 2 ? b[2] + (c[2] - b[2]) * Math.pow(t, 1.25) : Math.max(0, cr(a[2], b[2], c[2], d[2], t))]);
    }
    S.push(P[P.length - 1]);
    for (i = 0; i < S.length; i++) { if (i) L += Math.sqrt(Math.pow(S[i][0] - S[i - 1][0], 2) + Math.pow(S[i][1] - S[i - 1][1], 2)); S[i][3] = L; }
    for (i = 0; i < S.length; i++) { a = S[Math.max(0, i - 1)]; b = S[Math.min(S.length - 1, i + 1)]; t = Math.sqrt(Math.pow(b[0] - a[0], 2) + Math.pow(b[1] - a[1], 2)) || 1; S[i][4] = (b[1] - a[1]) / t; S[i][5] = -(b[0] - a[0]) / t; S[i][3] /= L; }
    f.S = S; f.length = L;
    // place on the strand: t along it, s across it (-1 = its left edge seen from root to tip, 1 = right edge)
    f.at = function (t, s) { var i = 0, u, a, b, x, y, w, nx, ny; t = Math.max(0, Math.min(1, t)); while (i < S.length - 2 && S[i + 1][3] < t) i++; a = S[i]; b = S[i + 1]; u = (t - a[3]) / ((b[3] - a[3]) || 1);
        x = a[0] + (b[0] - a[0]) * u; y = a[1] + (b[1] - a[1]) * u; w = a[2] + (b[2] - a[2]) * u; nx = a[4] + (b[4] - a[4]) * u; ny = a[5] + (b[5] - a[5]) * u; return [x + nx * s * w / 2, y + ny * s * w / 2, w, nx, ny]; };
    return f;
}
function strandPts(list, corner) { var i, s = []; for (i = 0; i < list.length; i++) s.push(Math.round(list[i][0] * 10) / 10 + "," + Math.round(list[i][1] * 10) / 10 + (list[i].c ? "*" : "")); return s.join(" "); }
function strand(c, name, path, o) {
    var f = strandForm(path), S = f.S, n = S.length, i, A = [], Z = [], p, k, g, out;
    for (i = 0; i < n - 1; i++) { p = f.at(S[i][3], 1); if (!i) p.c = true; A.push(p); p = f.at(S[i][3], -1); if (!i) p.c = true; Z.unshift(p); }
    p = [S[n - 1][0], S[n - 1][1]]; p.c = true; out = strandPts(A.concat([p], Z));
    if (o.only == "shadow") return shape(c, name, out, o.fill);
    g = group(c, name); shape(g, "Colour", out, o.fill);
    if (o.shade) { // the shade lies on the side that turns away from the light and runs out in the tip
        var h = typeof o.shade == "string" ? [o.shade] : o.shade, side = h[0] == "left" ? -1 : 1, m = h[1] || 0.45, t0 = h[2] === undefined ? 0.2 : h[2], t1 = h[3] === undefined ? 1 : h[3], E = [], I = [], u, e;
        for (i = 0; i <= 8; i++) { u = i / 8; e = t0 + (t1 - t0) * u; p = f.at(e, side); if (i == 0 || i == 8) p.c = true; E.push(p); if (i && i < 8) I.unshift(f.at(e, side * (1 - 2 * m * Math.min(1, u * 2.2)))); }
        shape(g, "Shade", strandPts(E.concat(I)), o.shadeFill);
    }
    if (o.shine) for (k = 0; k < o.shine.length; k++) { // light on hair: a band across the strand, both ends torn into points along the hair
        var sh = o.shine[k], a = sh[0], b = o.shine[k][1], M = o.shine[k][2] || 3, l = o.shine[k][3] === undefined ? -0.7 : o.shine[k][3], r = o.shine[k][4] === undefined ? 0.7 : o.shine[k][4], up = [], dn = [], x, v = [1, 0.35, 0.8, 0.25, 0.95, 0.45, 0.7], z = [0.5, 0.9, 0.3, 1, 0.42, 0.75, 0.6], mid = (a + b) / 2, H = (b - a) / 2;
        for (i = 0; i < M; i++) { x = l + (r - l) * (i + 0.5) / M; e = (r - l) / M / 2;
            p = f.at(mid - H * v[(i + k) % 7], x + e * 0.55); p.c = true; if (i) { var q = f.at(mid - H * 0.08, x - e * 0.8); up.push(q); } up.push(p);
            p = f.at(mid + H * z[(i + k) % 7], x - e * 0.55); p.c = true; if (i) { q = f.at(mid + H * 0.2, x - e * 1.1); dn.unshift(q); } dn.unshift(p); }
        p = f.at(mid + H * 0.1, r); q = f.at(mid + H * 0.1, l); shape(g, "Shine " + (k + 1), strandPts([q].concat(up, [p], dn)), o.shineFill);
    }
    if (o.line) for (k = -1; k <= 1; k += 2) { // ink: nothing at the root, full in the middle, fine at the tip, so that the colour reaches the point
        var X = [], Y = [], q, w, full = o.open === undefined ? 0.35 : o.open, from = (o.from && (k < 0 ? o.from[0] : o.from[1])) || 0; if (from >= 1) continue;
        var T0 = [from]; for (i = 0; i < n; i++) if (S[i][3] > from + 0.02) T0.push(S[i][3]); /* the ink uses the same places as the colour, so no colour looks out behind it */
        for (i = 0; i < T0.length; i++) { u = T0[i]; p = f.at(u, k); w = Math.min((o.ink || 8) * Math.min(1, (u - from) / full + (from ? 0 : o.start || 0)), Math.max(1.6, p[2] * 0.36)); if (i == 0 || i == T0.length - 1) p.c = true; X.push(p);
            if (i < T0.length - 1) { q = [p[0] - k * p[3] * w, p[1] - k * p[4] * w]; if (!i && w > 0.3) q.c = true; if (i || w > 0.3) Y.unshift(q); } }
        shape(g, k < 0 ? "Ink left" : "Ink right", strandPts(X.concat(Y)), o.line);
    }
    return g;
}
// a list of strands with one look: [["name", "x,y,w x,y,w ... x,y,0", {own settings}], ...]. only = a colour: just the silhouettes, for the shade they throw on the face
function strands(c, list, look, only) {
    var i, k, o;
    for (i = 0; i < list.length; i++) { o = {}; for (k in look) if (look.hasOwnProperty(k)) o[k] = look[k]; if (list[i][2]) for (k in list[i][2]) if (list[i][2].hasOwnProperty(k)) o[k] = list[i][2][k]; if (only) o = { only: "shadow", fill: only }; strand(c, list[i][0], list[i][1], o); }
}
