// CLOTH: draws what forms.jsx works out: clothArm, clothLeg, clothCuff, clothWrap, clothEnd, clothPanel, clothHand, clothBoot, clothTrunk, clothNeck, clothHead, doll. Loaded when a drawing uses one of them or FORM. Guide: references/causes.md
// o everywhere: fill, shade, line (colours), width (outline). All other settings go to the law of the same name in forms.jsx
function clothLines(c, L, o) { var i; for (i = 0; i < L.length; i++) pen(c, "Fold " + (i + 1), FORM.text(L[i].p), o.line, (o.width || 4) * L[i].w, L[i].mode); }
function clothEdge(c, name, P, o, k, mode) { // a sharp crease is two strokes that meet, never one stroke bent round it
    var i, a, b, from = 0, n = 0; function stroke(Q) { n++; return pen(c, name + (n > 1 ? " " + n : ""), FORM.text(Q), o.line, (o.width || 4) * (k || 1), mode || "long"); }
    for (i = 1; i < P.length - 1; i++) if (P[i][2]) { a = FORM.unit(FORM.sub(P[i], P[i - 1])); b = FORM.unit(FORM.sub(P[i + 1], P[i])); if (a[0] * b[0] + a[1] * b[1] < 0.35 && i - from > 1 && P.length - i > 2) { stroke(P.slice(from, i + 1)); from = i; } }
    return stroke(P.slice(from));
}
function clothCopy(o, more) { var q = {}, i; for (i in o) if (o.hasOwnProperty(i)) q[i] = o[i]; for (i in more) if (more.hasOwnProperty(i) && more[i] !== undefined) q[i] = more[i]; return q; }
function clothTube(c, name, r, o) {
    group(c, name, function (g) {
        part(g, name + " cloth", FORM.text(r.outline), { fill: o.fill, line: o.line, width: o.width, noLine: true, inside: function (m) { var i; for (i = 0; i < r.shades.length; i++) shape(m, "Shade " + (i + 1), FORM.text(r.shades[i].p), o.shade); clothLines(m, r.folds, o); } });
        clothEdge(g, "Outer edge", r.lines[0].p, o); clothEdge(g, "Inner edge", r.lines[1].p, o, 0.95);
    });
    return r;
}
// a sleeve over a bent arm. a = one arm from FORM.pose() or three points [shoulder, elbow, end of the sleeve]. o.w = half width, about 0.17 of the upper arm. o.cuff = {len, trim, fill, shade, trimFill} or false. o.hand = { fill, shade, len, grip } draws the hand of the pose between the inside and the front of the cuff; or a function(ring) of your own, ring.hand = [x, y] where it starts
function clothArm(c, name, a, o) {
    var q = a.J ? clothCopy({ top: a.top, pit: a.pit, body: a.body, down: a.down }, o) : o, J = a.J || a, r = clothTube(c, name, FORM.sleeve(J, q), q), z = a.J ? a.z : (o.z || 0), own = o.hand; if (own && typeof own !== "function") o = clothCopy(o, { hand: function () { clothHand(c, name + " hand", a, clothCopy({ line: o.line, width: (o.width || 4) * 0.8, part: a.held ? "behind" : undefined }, own)); } });
    if (o.cuff) clothCuff(c, name + " cuff", J[2], r.dir[1], z, clothCopy({ r: q.w * 1.08, line: q.line, width: q.width, fill: q.fill, shade: q.shade, hand: o.hand }, o.cuff)); else if (o.hand) o.hand({ hand: J[2], dir: r.dir[1] });
    return r;
}
// a trouser leg. a = one leg from FORM.pose() or [hip, knee, end]. o.tuck = 1: it ends in a boot, the cloth puffs out above it; o.into = height of that boot (the "up" of clothBoot)
function clothLeg(c, name, a, o) { var q = a.J ? clothCopy({ top: a.top, pit: a.pit, body: a.body }, o) : o, J = a.J || a; if (o.into > 30) J = [J[0], J[1], FORM.mix(J[2], J[1], (o.into - 16) / 245)]; return clothTube(c, name, FORM.leg(J, q), q); }
function clothCuff(c, name, p, d, z, o) {
    var r = FORM.cuff(p, d, z, { r: o.r, len: o.len || o.r * 1.6, trim: o.trim || 0, trimAt: o.trimAt, flare: o.flare, eye: o.eye });
    group(c, name, function (g) {
        if (r.see) { shape(g, "Inside", FORM.text(r.back), o.shade); clothEdge(g, "Back edge", r.backLine, o, 0.9); }
        if (o.hand) o.hand(r);
        part(g, name + " front", FORM.text(r.pts), { fill: o.fill, line: o.line, width: o.width, tips: true, inside: function (m) { shape(m, "Shade", FORM.text(FORM.shadeRing(r)), o.shade); if (o.trim) { shape(m, "Trim", FORM.text(r.trim), o.trimFill || "#DCCBAE"); clothEdge(m, "Trim line", r.trimLine, o, 0.6); } } });
    });
    return r;
}
// o.open: false = something fills it (a belt round a waist): no inside to see
// a scarf, belt, collar or bandage. inside() draws what it goes round (the neck), between its back and its front
function clothWrap(c, name, p, up, r, o, inside) {
    var w = FORM.wrap(p, up, r, o), i;
    group(c, name, function (g) {
        if (o.open !== false) { shape(g, "Inside", FORM.text(w.inside), o.shade); clothEdge(g, "Back edge", w.insideLine, o, 0.95); } if (inside) inside(g);
        for (i = 0; i < w.rolls.length; i++) (function (q) {
            part(g, "Turn " + (q.k + 1), FORM.text(q.p), { fill: o.fill, line: o.line, width: o.width, inside: function (m) { var j, F = []; for (j = 0; j < w.shades.length; j++) if (w.shades[j].k === q.k) shape(m, "Shade", FORM.text(w.shades[j].p), o.shade); for (j = 0; j < w.folds.length; j++) if (w.folds[j].k === q.k) F.push(w.folds[j]); clothLines(m, F, o); } });
        })(w.rolls[i]);
    });
    return w;
}
// a loose end (scarf, belt, ribbon, lock of hair): p held here, d leaves in this direction, len, widths [[0, 6], [0.5, 12], [1, 0]]
function clothEnd(c, name, p, d, len, widths, o) { var r = FORM.ribbon(FORM.loose(p, d, len, o), widths, o); part(c, name, FORM.text(r.p), { fill: o.fill, line: o.line, width: o.width, tips: widths[widths.length - 1][1] === 0, inside: function (m) { var i; for (i = 0; i < r.shades.length; i++) shape(m, "Shade " + (i + 1), FORM.text(r.shades[i]), o.shade); clothLines(m, r.folds, o); } }); return r; }
// one half of a coat, a skirt or a cape between two points of the belt. o.trim = width of a border along the hem and along edge o.trimOn ("a" or "b")
function clothPanel(c, name, a, b, o) {
    var r = FORM.panel(a, b, o), M = FORM.mix(FORM.mix(a, b, 0.5), r.hem[Math.floor(r.hem.length / 2)], 0.5), T = [];
    function off(P, k) { var i = Math.floor(P.length / 2), n = FORM.normal(P, i), s = (M[0] - P[i][0]) * n[0] + (M[1] - P[i][1]) * n[1] > 0 ? k : -k, Q = []; for (i = 0; i < P.length; i++) { n = FORM.add(P[i], FORM.normal(P, i), s); if (i === 0 || i === P.length - 1) n[2] = 1; Q.push(n); } return Q; }
    function ends(P) { var Q = P.slice(0), n = Q.length - 1; Q[0] = [Q[0][0], Q[0][1], 1]; Q[n] = [Q[n][0], Q[n][1], 1]; return Q; }
    if (o.trim) { var E = o.trimOn === "a" ? r.edgeA : r.edgeB, A = off(E, o.trim), B = off(r.hem, o.trim); T = [[ends(E), A], [ends(r.hem), B]]; }
    part(c, name, FORM.text(r.p), { fill: o.fill, line: o.line, width: o.width, inside: function (m) { var i; for (i = 0; i < r.shades.length; i++) shape(m, "Shade " + (i + 1), FORM.text(r.shades[i].p), o.shade); clothLines(m, r.folds, o); for (i = 0; i < T.length; i++) shape(m, "Trim " + (i + 1), FORM.text(T[i][0].concat(T[i][1].slice(0).reverse())), o.trimFill || "#DCCBAE"); for (i = 0; i < T.length; i++) clothEdge(m, "Trim line " + (i + 1), T[i][1], o, 0.55); } });
    return r;
}
// a solid form: the side away from the light (top left) is in shade. The lit part is the same outline pushed towards the light. o.push = how far, 0 = flat
function clothSolid(c, name, P, o, more) {
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, i, Q = [], d; for (i = 0; i < P.length; i++) { x0 = Math.min(x0, P[i][0]); x1 = Math.max(x1, P[i][0]); y0 = Math.min(y0, P[i][1]); y1 = Math.max(y1, P[i][1]); } d = Math.min(x1 - x0, y1 - y0) * (o.push === undefined ? 0.22 : o.push);
    for (i = 0; i < P.length; i++) Q.push([P[i][0] - d * 0.8, P[i][1] - d * 0.6, P[i][2]]);
    return part(c, name, FORM.text(P), { fill: d ? o.shade : o.fill, line: o.line, width: o.width, inside: function (m) { if (d) shape(m, name + " light", FORM.text(Q), o.fill); if (more) more(m); } });
}
// a hand from its bones. a = an arm of FORM.pose() (or { hand: { points, palm, thumb, at } }). o.len = wrist to fingertip (about 0.10 of her height, default from the pose), o.grip = open, flat, relaxed, rest, fist, point, two, grip, pinch, thumb up or numbers like FORM.GRIPS. o.part = "behind" or "front": only what lies behind or in front of the thing it holds
function clothHand(c, name, a, o) {
    var P = FORM.hand(a.hand, o.at || a.hand.at, o.len || a.hand.len, o.grip || a.grip), L = o.len || a.hand.len, i;
    group(c, name, function (g) { for (i = 0; i < P.length; i++) if (!o.part || (o.part === "front") === P[i].front) (function (q) {
        clothSolid(g, q.n, q.p, { fill: q.dark ? o.shade : o.fill, shade: o.shade, line: o.line, width: o.width, push: q.dark || L < 45 ? 0 : (q.n === "Palm" ? 0.12 : 0.24) });
        if (q.root) shape(g, "Joint", FORM.text(q.root), o.fill);
        var j; if (L >= 45) for (j = 0; j < q.folds.length; j++) pen(g, "Fold", FORM.text(q.folds[j]), o.fold || o.line, (o.width || 3) * 0.55, "both");
        if (q.nail && L > 90) shape(g, "Nail", FORM.text(q.nail), o.nail || "#FCE8DC", { line: o.line, width: (o.width || 3) * 0.35 });
    })(P[i]); });
    return P;
}
// a shoe or boot from the foot of the pose. a = a leg of FORM.pose(). o.up = height of its shaft in thousandths of her height (40 = shoe, 130 = boot), o.wide = half its width at the top
function clothBoot(c, name, a, o) {
    var r = FORM.boot(a, o); group(c, name, function (g) {
        clothSolid(g, name + " form", r.outline, o, function (m) { var i; if (r.line) pen(m, "Edge of the sole", FORM.text(r.line), o.line, (o.width || 4) * 0.6, "both"); for (i = 0; i < r.folds.length; i++) pen(m, "Ankle fold", FORM.text(r.folds[i]), o.line, (o.width || 4) * 0.55, "both"); });
        if (r.sole) part(g, "Sole", FORM.text(r.sole), { fill: o.sole || o.shade, line: o.line, width: o.width });
    }); return r;
}
// the trunk. o.loose = how much wider than the body the cloth is (1.05 shirt, 1.12 coat), o.from, o.to = heights (815 neck, 528 hips)
function clothTrunk(c, name, P, o) {
    var U = [818, 806, 788, 764, 728, 690, 655, 625, 592, 560, 528], L = [], Q = [], X = [], i, w = o.loose || 1.05, from = o.from || 818, to = o.to || 528, l, r;
    for (i = 0; i < U.length; i++) if (U[i] <= from && U[i] >= to) { l = P.side(U[i], -w); r = P.side(U[i], w); L.push(l); Q.push(r); X.push(P.side(U[i], i % 3 === 1 ? 0.42 : 0.56)); }
    L[0][2] = Q[0][2] = L[L.length - 1][2] = Q[Q.length - 1][2] = 1; i = X.length - 1; X[0][2] = X[i][2] = 1;
    return part(c, name, FORM.text(L.concat(Q.slice(0).reverse())), { fill: o.fill, line: o.line, width: o.width, inside: function (m) { shape(m, "Shade", FORM.text(X.concat([P.side(to, 1.5), P.side(from, 1.5)])), o.shade); if (o.inside) o.inside(m); } });
}
function clothNeck(c, name, P, o) { return clothSolid(c, name, P.neck.shape(), clothCopy({ push: 0.30 }, o)); }
// the bare head: skull, jaw and nose at every turn. Places on it: P.head.at(degrees from the middle of the face, height 0 chin .. 1 skull): eyes at 24 and 0.47, ear at 95 and 0.42, mouth at 0 and 0.16, brows at 25 and 0.58
function clothHead(c, name, P, o) { return clothSolid(c, name, P.head.shape(), clothCopy({ push: 0.10 }, o)); }
// the hips under belt and coat: closes the place between the legs
function clothHips(c, name, P, o) { return shape(c, name, FORM.text([P.side(606, -0.96).concat([1]), P.side(606, 0.96).concat([1]), P.side(560, 0.97), P.side(518, 0.98), FORM.add(P.side(505, 0), [0, 32 * P.k]), P.side(518, -0.98), P.side(560, -0.97)]), o.shade); }
// a belt round the waist, lying on the body. o.at = its height (600), o.high = width in thousandths of her height (30), o.loose
function clothBelt(c, name, P, o) { var u = o.at || 600, m = P.side(u, 0), d = FORM.unit(FORM.sub(P.side(u + 20, 0), P.side(u - 20, 0))), r = FORM.len(FORM.sub(P.side(u, 1), m)) * (o.loose || 1.07), h = (o.high || 30) * P.k; return clothWrap(c, name, FORM.add(m, d, h * 0.55), d, r, clothCopy({ open: false, turns: 1, sag: 0.05, slant: 0, grow: 0.02, front: Math.sin(P.look * Math.PI / 180) }, clothCopy(o, { high: h / r }))); }
// one part of a coat or skirt that hangs from the belt. half = "R" or "L" (her right or left front half, open in the middle) "front" (a closed coat or a skirt in one piece, drawn after both legs) or "back" (seen from the front: the inside of the cloth behind the legs). o.len in thousandths of her height (230 middle of the thigh, 330 knee, 470 ankle), o.open = degrees between the middle of her body and the edge (8), o.flare = how much it widens (0.18; heavy coat 0.3). The wind comes from the pose; on a raised thigh the edge lies along the thigh. Everything of clothPanel can be set too (da, db, pipes, trim, wave)
function clothCoat(c, name, P, half, o) {
    var k = P.k, back = half === "back" || half === "front", inner = half === "back" && !P.fromBehind || half === "front" && P.fromBehind, fl = o.flare === undefined ? 0.18 : o.flare, g = o.open === undefined ? 8 : o.open, z = P.fromBehind, a, b, da, db, t, L = P.leg[half];
    if (back) { a = P.side("belt", -1.03); b = P.side("belt", 1.03); da = [-fl, 1]; db = [fl, 1]; }
    else { t = (half === "R") !== z ? -1 : 1; a = P.side("belt", 1.03 * t); da = [fl * t, 1]; b = P.skin("belt", half === "R" ? -g : g, 4); db = [0.03 * t, 1]; if (!b.seen && !z) b = P.side("belt", P.look > 0 ? 1 : -1); if (P.raised[half]) { t = FORM.sub(L.J[1], L.J[0]); if (FORM.len(t) > 60 * k) db = FORM.unit(FORM.add(FORM.unit(t), [0, 0.25])); } }
    t = o.trim; if (!back && a[0] > b[0]) { g = a; a = b; b = g; g = da; da = db; db = g; half = "a"; } else half = back ? "" : "b";
    return clothPanel(c, name, a, b, clothCopy({ da: da, db: db, wind: P.wind, light: 0.7, pipes: back ? 4 : 2, wave: 0.12 * FORM.len(P.wind), trimOn: half || undefined }, clothCopy(o, { len: (o.len || 230) * k, fill: inner ? (o.inside || o.shade) : o.fill, shade: inner ? (o.insideShade || o.shade) : o.shade, trim: inner ? 0 : t })));
}
// the whole figure from far to near, in the order of P.order: D = { behind, arm(side), coatBack, coat(side), leg(side), hips, trunk, belt, neck, head, thing, fingers(side) }; what is missing is left out. thing = what she holds, drawn between the far and the near parts of her hands; fingers = clothHand(..., { part: "front" })
function clothOrder(P, D) {
    var i, n, K = { "what flies behind her": "behind", "back of the coat": "coatBack", "neck in its scarf": "neck", "what she holds": "thing" };
    for (i = 0; i < P.order.length; i++) { n = P.order[i]; if (/^(arm|leg|coat|fingers) [RL]$/.test(n)) { if (D[n.slice(0, -2)]) D[n.slice(0, -2)](n.slice(-1)); } else if (D[K[n] || n]) D[K[n] || n](); }
}
// DOLL: the pose P (see FORM.pose) as a plain dressed figure, to look at before anything is drawn; also the shortest example of a whole figure. Red letter = her right (R) or left (L) hand
function doll(c, P, o) {
    var R = FORM.pose(P, o), k = R.k, line = "#1B1A22", lw = Math.max(1.6, 2.7 * k), coat = { fill: "#5B7394", shade: "#445874", line: line, width: lw }, legs = { fill: "#5C5A63", shade: "#46444D", line: line, width: lw, w: 27 * k * R.wide, tuck: 0.8, into: 40 }, red = { fill: "#B8434E", shade: "#8B2C38", line: line, width: lw }, skin = { fill: "#F7CFB0", shade: "#E3A986", line: line, width: lw * 0.8 }, boot = { fill: "#4A4850", shade: "#36343B", line: line, width: lw }, W = R.wind, H = R.head, yaw = H.turn * Math.PI / 180;
    clothOrder(R, {
        behind: function () { if (W[0] || W[1]) clothEnd(c, "Scarf end", FORM.add(R.neck.p, [0, 6 * k]), [W[0] < 0 ? -0.8 : 0.8, 0.5], 210 * k, [[0, 9 * k], [0.5, 13 * k], [1, 15 * k]], clothCopy(red, { wind: W, light: 1.2 })); },
        arm: function (s) { var p; clothArm(c, "Arm " + s, R.arm[s], clothCopy(coat, { w: 21.5 * k * R.wide, cuff: { len: 34 * k, trim: 7 * k, fill: "#6D86A8" }, hand: skin })); p = FORM.add(R.arm[s].hand.at, FORM.unit(R.arm[s].hand.points), 122 * k); text(c, "Side " + s, s, p[0], p[1] - 11 * k, { size: 30 * k, align: "center", fill: "#C03B2B" }); },
        leg: function (s) { clothLeg(c, "Leg " + s, R.leg[s], legs); clothBoot(c, "Shoe " + s, R.leg[s], boot); },
        thing: function () { var t = R.hold.at, a = t(-0.25), b = t(1.2), e = t(P.hold.to || 1.6), d = FORM.unit(FORM.sub(b, a)), n = [-d[1], d[0]], w = 9 * k; shape(c, "Blade", FORM.text([FORM.add(b, n, -w).concat([1]), FORM.add(FORM.mix(b, e, 0.93), n, -w).concat([1]), e.concat([1]), FORM.add(b, n, w).concat([1])]), "#DDE3EA", { line: line, width: lw * 0.8 }); shape(c, "Handle", FORM.text([FORM.add(a, n, -w).concat([1]), FORM.add(b, n, -w).concat([1]), FORM.add(b, n, w).concat([1]), FORM.add(a, n, w).concat([1])]), "#6B4A35", { line: line, width: lw * 0.8 }); },
        fingers: function (s) { clothHand(c, "Fingers " + s, R.arm[s], clothCopy(skin, { part: "front" })); },
        hips: function () { clothHips(c, "Hips", R, legs); }, trunk: function () { clothTrunk(c, "Trunk", R, clothCopy(coat, { loose: 1.03 })); }, belt: function () { clothBelt(c, "Belt", R, red); },
        neck: function () { clothWrap(c, "Scarf", FORM.add(R.neck.p, R.neck.d, 6 * k), R.neck.d, 40 * k, clothCopy(red, { turns: 2, high: 0.42, sag: 0.8, front: Math.sin(yaw) }), function (h) { clothNeck(h, "Neck", R, skin); }); },
        head: function () {
            var back = Math.cos(yaw) < -0.3, j, e, s = Math.sin(yaw) < 0 ? -1 : 1, n; clothHead(c, "Head", R, back ? { fill: "#5A4A44", shade: "#463833", line: line, width: lw } : clothCopy(skin, { width: lw })); if (back) return;
            for (j = -1; j < 2; j += 2) { e = H.at(24 * j, 0.47); if (e.seen) { n = Math.abs(Math.cos(yaw + 24 * j * Math.PI / 180)); oval(c, "Eye", e[0], e[1], 7 * k * Math.max(0.3, n), 10 * k, line); pen(c, "Brow", FORM.text([H.at(14 * j, 0.60), H.at(24 * j, 0.62), H.at(36 * j, 0.59)]), line, lw, "both"); } }
            if (Math.abs(H.turn) < 62) pen(c, "Nose", FORM.text([H.at(4 * s, 0.42, 3), H.at(5 * s, 0.325, 13), H.at(-1 * s, 0.29, 4)]), line, lw * 0.8, "both"); if (Math.cos(yaw) > -0.1) pen(c, "Mouth", FORM.text([H.at(-11, 0.165), H.at(0, 0.155), H.at(11, 0.165)]), line, lw * 0.8, "both");
        }
    });
    return R;
}
