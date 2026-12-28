// Drawing engine for Adobe Illustrator (ExtendScript, old JavaScript: var only, no arrow functions, brackets round nested ? :).
// ai.mjs puts this file in front of a drawing.jsx and runs both. Coordinates: x to the right, y DOWN, in board units, from the top left corner.
// Every shape is also written down as numbers (REC), so that ai.mjs can check the drawing without looking at Illustrator again.
if (!Array.prototype.indexOf) Array.prototype.indexOf = function (v) { for (var i = 0; i < this.length; i++) if (this[i] === v) return i; return -1; };
if (!String.prototype.trim) String.prototype.trim = function () { return this.replace(/^\s+|\s+$/g, ""); };

var DOC = null, BOARD = { name: "Drawing", width: 2000, height: 2000 }, OX = 0, OY = 0, T = [1, 0, 0, 1, 0, 0];
var INSIDE = 0, REC = [], ERR = [], HEAL = {}, NOTE = [], WHERE = [], OLDTMP = null;
function healed(k) { HEAL[k] = (HEAL[k] || 0) + 1; }
function toJson(v) {
    var i, a = [], t = typeof v;
    if (v === null || t == "undefined") return "null";
    if (t == "number") return isFinite(v) ? String(Math.round(v * 1000) / 1000) : "null";
    if (t == "boolean") return String(v);
    if (t == "string") return '"' + v.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/[\x00-\x1f]/g, " ") + '"';
    if (v instanceof Array) { for (i = 0; i < v.length; i++) a.push(toJson(v[i])); return "[" + a.join(",") + "]"; }
    for (i in v) if (v.hasOwnProperty(i)) a.push(toJson(String(i)) + ":" + toJson(v[i]));
    return "{" + a.join(",") + "}";
}
// the last step is written to a file before it is done: after a crash ai.mjs can say where it was
function step(s) { if (!RUN.trace) return; var f = new File(RUN.trace); f.encoding = "UTF-8"; f.open("w"); f.write(WHERE.join(" > ") + " > " + s); f.close(); }
// one part that fails must not take the whole drawing with it
function guard(name, fn) {
    var r = null, depth = WHERE.length, old = T, ins = INSIDE;
    WHERE.push(name);
    try { r = fn(); } catch (e) { ERR.push({ where: WHERE.join(" > "), message: String(e.message || e), line: (e.line || 0) - RUN.lines, number: e.number || 0 }); T = old; INSIDE = ins; }
    WHERE.length = depth;
    return r;
}

// ---------------------------------------------------------------- document
// a fingerprint of everything on the board: if it has changed since the last run, a person has worked on it
function fingerprint(doc) {
    var h = 7, i, p, b, s;
    function add(v) { h = (h * 31 + Math.abs(Math.round(v))) % 1000000007; }
    var n = doc.pathItems.length, L, G, j;
    if (n > 600) { // a large drawing: reading every path takes minutes. Layers and their groups are enough to see that somebody worked on it
        for (i = 0; i < doc.layers.length; i++) { L = doc.layers[i]; add(L.name.length); add(L.pageItems.length); add(L.visible ? 1 : 0); G = L.groupItems; for (j = 0; j < G.length && j < 60; j++) { p = G[j]; b = p.geometricBounds; add(b[0] * 10); add(b[1] * 10); add(b[2] * 10); add(b[3] * 10); add(p.opacity); add(p.pageItems.length); } }
        return n + "-large-" + doc.pageItems.length + "-" + h;
    }
    for (i = 0; i < doc.pathItems.length; i++) {
        p = doc.pathItems[i]; b = p.geometricBounds; add(p.pathPoints.length); add(b[0] * 10); add(b[1] * 10); add(b[2] * 10); add(b[3] * 10); add(p.opacity); add(p.hidden ? 1 : 0);
        if (p.filled && p.fillColor.typename == "RGBColor") { add(p.fillColor.red); add(p.fillColor.green); add(p.fillColor.blue); }
        if (p.stroked) add(p.strokeWidth * 100);
    }
    for (i = 0; i < doc.textFrames.length; i++) { s = doc.textFrames[i].contents; add(s.length); b = doc.textFrames[i].geometricBounds; add(b[0] * 10); add(b[1] * 10); }
    return doc.pathItems.length + "-" + doc.textFrames.length + "-" + doc.pageItems.length + "-" + h;
}
function board(o) {
    var i, d, tmp; step("looking for the document");
    for (i in o) if (o.hasOwnProperty(i)) BOARD[i] = o[i];
    if (RUN.poses && !RUN.posing) { RUN.boardName = BOARD.name; RUN.axis = BOARD.width / 2; return; } // a pose test has a board of its own
    for (i = 0; i < app.documents.length; i++) {
        d = app.documents[i];
        if (d.artboards[0].name != BOARD.name) continue;
        try { if (RUN.same && d.saved && d.fullName.fsName.replace(/\\/g, "/").toLowerCase() == RUN.same) { DOC = d; break; } } catch (e8) { } // a document without a file has no name
        if (RUN.print && fingerprint(d) == RUN.print) { DOC = d; break; }
        NOTE.push("A document with this drawing was changed by hand. It stays as it is, the new version is in a new document.");
    }
    if (DOC) {
        step("clearing the board"); app.activeDocument = DOC;
        tmp = DOC.layers.add(); tmp.name = "tmp";
        // everything at once: taking away 90 layers one by one costs minutes
        for (i = 0; i < DOC.layers.length; i++) { DOC.layers[i].locked = false; DOC.layers[i].visible = true; }
        try { app.executeMenuCommand("selectall"); app.executeMenuCommand("clear"); } catch (e9) { }
        for (i = DOC.layers.length - 1; i >= 0; i--) if (DOC.layers[i].name != "tmp") { DOC.layers[i].locked = false; DOC.layers[i].visible = true; DOC.layers[i].remove(); }
        for (i = DOC.gradients.length - 1; i >= 0; i--) if (DOC.gradients[i].name.indexOf("Drawn ") === 0) try { DOC.gradients[i].remove(); } catch (e) { }
    } else {
        DOC = app.documents.add(BOARD.print ? DocumentColorSpace.CMYK : DocumentColorSpace.RGB, BOARD.width, BOARD.height);
        DOC.artboards[0].name = BOARD.name; tmp = DOC.layers[0]; tmp.name = "tmp";
    }
    OLDTMP = tmp;
    var r = DOC.artboards[0].artboardRect; OX = r[0]; OY = r[1];
    if (Math.abs(r[2] - r[0] - BOARD.width) > 0.5 || Math.abs(r[1] - r[3] - BOARD.height) > 0.5) DOC.artboards[0].artboardRect = [OX, OY, OX + BOARD.width, OY - BOARD.height]; // the size was changed in drawing.jsx
}
function layer(name, fn) {
    if (RUN.poses && !RUN.posing) return null; // grounds and scenery are not part of a pose test
    if (!DOC) board({});
    var l = DOC.layers.add(); l.name = name;
    guard(name, function () { if (fn) fn(l); });
    return l;
}
function group(c, name, fn) {
    var g = c.groupItems.add(); g.name = name;
    if (fn) guard(name, function () { fn(g); });
    return g;
}

// ---------------------------------------------------------------- colour
function rgb(h) {
    if (!/^#[0-9a-fA-F]{6}$/.test(h)) throw new Error('colour "' + h + '" is not like #A1B2C3');
    var r = parseInt(h.substr(1, 2), 16), g = parseInt(h.substr(3, 2), 16), b = parseInt(h.substr(5, 2), 16), c;
    if (BOARD.print) {
        var v = app.convertSampleColor(ImageColorSpace.RGB, [r, g, b], ImageColorSpace.CMYK, ColorConvertPurpose.defaultpurpose);
        c = new CMYKColor(); c.cyan = v[0]; c.magenta = v[1]; c.yellow = v[2]; c.black = v[3]; return c;
    }
    c = new RGBColor(); c.red = r; c.green = g; c.blue = b; return c;
}
// fill: "#hex", null, or {from:"#..", to:"#..", angle:90, kind:"linear"|"radial"}; angle 0 = left to right, 90 = top to bottom
function paint(it, fill) {
    if (!fill) { it.filled = false; return; }
    it.filled = true;
    if (typeof fill == "string") { it.fillColor = rgb(fill); return; }
    var g = DOC.gradients.add(), c = new GradientColor();
    g.name = "Drawn " + REC.length + " " + (new Date()).getTime().toString(36); // a long name is cut, and then the gradient cannot be found
    g.type = fill.kind == "radial" ? GradientType.RADIAL : GradientType.LINEAR;
    g.gradientStops[0].color = rgb(fill.from); g.gradientStops[1].color = rgb(fill.to);
    c.gradient = g; it.fillColor = c;
    if (fill.angle && fill.kind != "radial") it.rotate(-fill.angle, false, false, true, false);
}

// ---------------------------------------------------------------- points
function num(s, whole) { var v = Number(s); if (s === "" || isNaN(v) || !isFinite(v)) throw new Error('"' + whole + '" is not a point like 120,45'); return v; }
// "x,y x,y* ..." : smooth through every point, * makes a corner
function points(s) {
    var r = [], k, q; if (s instanceof Array) { q = []; for (k = 0; k < s.length; k++) q.push(typeof s[k] === "string" ? s[k] : s[k][0] + "," + s[k][1] + (s[k][2] ? "*" : "")); s = q.join(" "); } // a list of points is as good as a text
    var a = s.trim().split(/\s+/);
    for (k = 0; k < a.length; k++) { q = a[k].replace("*", "").split(","); if (q.length != 2) throw new Error('"' + a[k] + '" is not a point like 120,45'); r.push({ x: num(q[0], a[k]), y: num(q[1], a[k]), c: a[k].indexOf("*") >= 0 }); }
    return r;
}
function dist(a, b) { return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)); }
function clean(p, closed) {
    var r = [], k;
    for (k = 0; k < p.length; k++) { if (r.length && dist(r[r.length - 1], p[k]) < 0.3) { r[r.length - 1].c = r[r.length - 1].c || p[k].c; healed("double points removed"); } else r.push(p[k]); }
    if (closed && r.length > 2 && dist(r[0], r[r.length - 1]) < 0.3) { r[0].c = r[0].c || r[r.length - 1].c; r.pop(); healed("double points removed"); }
    return r;
}
// The direction at a point leans to the nearer neighbour. With the plain "next minus last" rule, uneven spacing makes the line wobble.
function smooth(p, closed) {
    var n = p.length, k, q, a, b, d1, d2, tx, ty, L;
    for (k = 0; k < n; k++) {
        q = p[k]; a = p[k - 1] || (closed ? p[n - 1] : null); b = p[k + 1] || (closed ? p[0] : null);
        q.a = a; q.b = b; q.l = [q.x, q.y]; q.r = [q.x, q.y]; q.k = q.c || !a || !b;
        if (q.k) continue;
        d1 = dist(q, a); d2 = dist(q, b);
        tx = (q.x - a.x) / d1 * d2 + (b.x - q.x) / d2 * d1; ty = (q.y - a.y) / d1 * d2 + (b.y - q.y) / d2 * d1;
        if (q.t) { tx = q.t[0]; ty = q.t[1]; } // a direction that is known already
        L = Math.sqrt(tx * tx + ty * ty); if (L < 1e-6) { q.k = true; continue; }
        tx /= L; ty /= L;
        q.l = [q.x - tx * d1 / 3, q.y - ty * d1 / 3]; q.r = [q.x + tx * d2 / 3, q.y + ty * d2 / 3];
    }
    for (k = 0; k < n; k++) {
        q = p[k]; if (!q.k) continue;
        if (q.a && !q.a.k) q.l = [q.x + (q.a.r[0] - q.x) / 2, q.y + (q.a.r[1] - q.y) / 2];
        if (q.b && !q.b.k) q.r = [q.x + (q.b.l[0] - q.x) / 2, q.y + (q.b.l[1] - q.y) / 2];
    }
    for (k = 0; k < n; k++) { p[k].a = null; p[k].b = null; } // points must not hold each other for ever
    return p;
}
// SVG path data (all commands). Gives a list of {pts, closed}
function svgPaths(d) {
    var t = d.match(new RegExp("[a-zA-Z]|[-+]?(\\d+\\.?\\d*|\\.\\d+)([eE][-+]?\\d+)?", "g")) || [], i = 0, cmd = "", out = [], cur = null, x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, last = "";
    function n() { var v = parseFloat(t[i++]); if (isNaN(v)) throw new Error("the SVG path stops in the middle of a " + cmd); return v; }
    function start() { cur = { pts: [{ x: x, y: y, l: [x, y], r: [x, y], k: true }], closed: false }; out.push(cur); }
    function to(a, b, c, e, X, Y) { if (!cur) start(); cur.pts[cur.pts.length - 1].r = [a, b]; cur.pts.push({ x: X, y: Y, l: [c, e], r: [X, Y], k: true }); px = c; py = e; x = X; y = Y; }
    function quad(qx, qy, X, Y) { to(x + (qx - x) * 2 / 3, y + (qy - y) * 2 / 3, X + (qx - X) * 2 / 3, Y + (qy - Y) * 2 / 3, X, Y); px = qx; py = qy; }
    function arc(rx, ry, rot, big, sweep, X, Y) {
        if (!rx || !ry) { to(x, y, X, Y, X, Y); return; }
        var f = rot * Math.PI / 180, c = Math.cos(f), s = Math.sin(f), dx = (x - X) / 2, dy = (y - Y) / 2, a = c * dx + s * dy, b = -s * dx + c * dy, X0 = x, Y0 = y;
        rx = Math.abs(rx); ry = Math.abs(ry); var l = a * a / rx / rx + b * b / ry / ry; if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
        var q = Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * b * b - ry * ry * a * a) / (rx * rx * b * b + ry * ry * a * a))) * (big == sweep ? -1 : 1);
        var u = q * rx * b / ry, v = -q * ry * a / rx, cx = c * u - s * v + (X0 + X) / 2, cy = s * u + c * v + (Y0 + Y) / 2;
        var a0 = Math.atan2((b - v) / ry, (a - u) / rx), da = Math.atan2((-b - v) / ry, (-a - u) / rx) - a0;
        if (sweep && da < 0) da += 2 * Math.PI; if (!sweep && da > 0) da -= 2 * Math.PI;
        var m = Math.ceil(Math.abs(da) / (Math.PI / 2) - 1e-6), h = da / m, k = 4 / 3 * Math.tan(h / 4), j, p, r;
        function pt(w, g, z) { var ex = rx * (Math.cos(w) - z * g * Math.sin(w)), ey = ry * (Math.sin(w) + z * g * Math.cos(w)); return [cx + c * ex - s * ey, cy + s * ex + c * ey]; }
        for (j = 0; j < m; j++) { p = pt(a0 + j * h, k, 1); r = pt(a0 + (j + 1) * h, k, -1); var z = j == m - 1 ? [X, Y] : pt(a0 + (j + 1) * h, 0, 0); to(p[0], p[1], r[0], r[1], z[0], z[1]); }
    }
    while (i < t.length) {
        if (/[a-zA-Z]/.test(t[i])) cmd = t[i++]; else if (cmd == "M") cmd = "L"; else if (cmd == "m") cmd = "l";
        var U = cmd.toUpperCase(), R = cmd != U, bx = R ? x : 0, by = R ? y : 0, a, b, c, e, f, g;
        if (U == "M") { x = bx + n(); y = by + n(); sx = x; sy = y; start(); }
        else if (U == "Z") { if (cur) cur.closed = true; x = sx; y = sy; cur = null; }
        else if (U == "L") { a = bx + n(); b = by + n(); to(x, y, a, b, a, b); }
        else if (U == "H") { a = bx + n(); to(x, y, a, y, a, y); }
        else if (U == "V") { b = by + n(); to(x, y, x, b, x, b); }
        else if (U == "C") { a = bx + n(); b = by + n(); c = bx + n(); e = by + n(); f = bx + n(); g = by + n(); to(a, b, c, e, f, g); }
        else if (U == "S") { a = (last == "C" || last == "S") ? 2 * x - px : x; b = (last == "C" || last == "S") ? 2 * y - py : y; c = bx + n(); e = by + n(); f = bx + n(); g = by + n(); to(a, b, c, e, f, g); }
        else if (U == "Q") { a = bx + n(); b = by + n(); c = bx + n(); e = by + n(); quad(a, b, c, e); }
        else if (U == "T") { a = (last == "Q" || last == "T") ? 2 * x - px : x; b = (last == "Q" || last == "T") ? 2 * y - py : y; c = bx + n(); e = by + n(); quad(a, b, c, e); }
        else if (U == "A") { a = n(); b = n(); c = n(); e = n(); f = n(); g = bx + n(); arc(a, b, c, !!e, !!f, g, by + n()); }
        else throw new Error('"' + cmd + '" is not an SVG path command');
        last = U;
    }
    for (i = out.length - 1; i >= 0; i--) {
        var o = out[i].pts, z = o[o.length - 1];
        if (o.length < 2) { out.splice(i, 1); continue; }
        if (o.length > 2 && dist(o[0], z) < 0.01) { if (out[i].closed) { o[0].l = z.l; o.pop(); } }
    }
    return out;
}

// ---------------------------------------------------------------- moving, turning, mirroring
function mul(m, n) { return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]]; }
function under(m, fn) { var old = T, r; T = mul(T, m); r = fn(); T = old; return r; } // after a fault guard() puts T back
// place({x,y,scale,turn,around:[cx,cy]}, fn): everything drawn in fn is turned and scaled round "around", then moved by x,y
function place(o, fn) {
    var a = (o.turn || 0) * Math.PI / 180, s = o.scale || 1, c = o.around || [0, 0], C = Math.cos(a) * s, S = Math.sin(a) * s;
    return under([C, S, -S, C, c[0] - C * c[0] + S * c[1] + (o.x || 0), c[1] - S * c[0] - C * c[1] + (o.y || 0)], fn);
}
// both(fn): draws fn("left") as written and fn("right") mirrored round the axis (middle of the board if none is given)
function both(fn, axis) {
    var ax = axis === undefined ? (RUN.axis || BOARD.width / 2) : axis;
    guard("left", function () { fn("left"); });
    guard("right", function () { under([-1, 0, 0, 1, 2 * ax, 0], function () { fn("right"); }); });
}
function B(v) { return [T[0] * v[0] + T[2] * v[1] + T[4], T[1] * v[0] + T[3] * v[1] + T[5]]; }
function P(b) { return [OX + b[0], OY - b[1]]; }
function size() { return Math.sqrt(Math.abs(T[0] * T[3] - T[1] * T[2])); }

// ---------------------------------------------------------------- shapes
function build(c, p, closed, o) {
    step(o.name || "Shape");
    var it = c.pathItems.add(), k, q, a, l, r, rec = [];
    for (k = 0; k < p.length; k++) {
        a = B([p[k].x, p[k].y]); l = B(p[k].l); r = B(p[k].r); rec.push([a[0], a[1], l[0], l[1], r[0], r[1]]);
        q = it.pathPoints.add(); q.anchor = P(a); q.leftDirection = P(l); q.rightDirection = P(r); q.pointType = p[k].k ? PointType.CORNER : PointType.SMOOTH;
    }
    it.closed = closed; paint(it, o.fill);
    if (o.line) { it.stroked = true; it.strokeColor = rgb(o.line); it.strokeWidth = (o.width || 4) * size(); it.strokeCap = o.cap == "flat" ? StrokeCap.BUTTENDCAP : StrokeCap.ROUNDENDCAP; it.strokeJoin = o.join == "sharp" ? StrokeJoin.MITERENDJOIN : StrokeJoin.ROUNDENDJOIN; if (o.join == "sharp") it.strokeMiterLimit = 20; }
    else it.stroked = false;
    if (o.opacity) it.opacity = o.opacity;
    it.name = o.name || "Shape";
    REC.push({ name: it.name, where: WHERE.join(" > "), kind: o.kind || "shape", closed: closed, fill: typeof o.fill == "string" ? o.fill : (o.fill ? [o.fill.from, o.fill.to] : null), line: o.line || null, width: o.line ? it.strokeWidth : 0, join: o.join || "round", inside: !!o.inside, tips: !!o.tips, pts: rec });
    return it;
}
function opts(fill, o, name, kind) { var r = {}, k; if (o) for (k in o) if (o.hasOwnProperty(k)) r[k] = o[k]; if (fill !== undefined) r.fill = fill; r.name = name; r.kind = kind; r.inside = INSIDE > 0; return r; }
// any closed shape. pts: "x,y x,y* ..." or SVG path data that starts with M
function shape(c, name, pts, fill, o) {
    if (/^\s*[Mm]/.test(pts)) {
        var s = svgPaths(pts), i, g;
        if (!s.length) throw new Error("the SVG path of " + name + " is empty");
        if (s.length == 1) return build(c, s[0].pts, s[0].closed || !!fill, opts(fill, o, name, "svg"));
        g = c.compoundPathItems.add(); g.name = name; // holes stay holes
        for (i = 0; i < s.length; i++) build(g, s[i].pts, s[i].closed || !!fill, opts(fill, o, name, "svg"));
        if (o && o.evenOdd) g.pathItems[0].evenodd = true;
        return g;
    }
    return build(c, smooth(clean(points(pts), true), true), true, opts(fill, o, name, "shape"));
}
// an open line of one width
function line(c, name, pts, colour, width, o) {
    o = opts(null, o, name, "line"); o.line = colour; o.width = width;
    if (/^\s*[Mm]/.test(pts)) { var s = svgPaths(pts), i, it; for (i = 0; i < s.length; i++) it = build(c, s[i].pts, s[i].closed, o); return it; }
    return build(c, smooth(clean(points(pts), false), false), false, o);
}
// a pen line that gets thinner. mode: "both" ends thin, "start" = thick at the start, "end" = thick at the end, "long" = even with short thin ends
function pen(c, name, pts, colour, width, mode, opacity) {
    var p = clean(points(pts), false), n, k, len = [0], A = [], Z = [], t, h, a, b, tx, ty, L, e;
    if (p.length < 2) throw new Error("a pen line needs two points");
    if (p.length == 2) p = [p[0], { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 }, p[1]];
    n = p.length;
    for (k = 1; k < n; k++) len[k] = len[k - 1] + dist(p[k], p[k - 1]);
    for (k = 0; k < n; k++) {
        t = len[k] / len[n - 1]; a = p[Math.max(0, k - 1)]; b = p[Math.min(n - 1, k + 1)]; tx = b.x - a.x; ty = b.y - a.y; L = Math.sqrt(tx * tx + ty * ty) || 1;
        if (mode == "start") h = 1 - t; else if (mode == "end") h = t; else if (mode == "long") h = Math.min(1, 7 * t, 7 * (1 - t)); else h = Math.pow(Math.abs(Math.sin(Math.PI * t)), 0.7);
        h = h * width / 2; e = k === 0 || k == n - 1;
        if (h < 0.05) A.push({ x: p[k].x, y: p[k].y, c: true });
        else if (e) { // the thick end is round, not chopped off
            tx /= L; ty /= L; L = 1; t = k === 0 ? -h : h; b = { x: p[k].x + tx * t, y: p[k].y + ty * t, c: false, t: k === 0 ? [-ty, tx] : [ty, -tx] };
            if (k === 0) A.push(b); A.push({ x: p[k].x - ty * h, y: p[k].y + tx * h, c: false, t: [tx, ty] }); if (k > 0) A.push(b);
            Z.unshift({ x: p[k].x + ty * h, y: p[k].y - tx * h, c: false, t: [-tx, -ty] });
        } else { A.push({ x: p[k].x - ty / L * h, y: p[k].y + tx / L * h, c: e }); Z.unshift({ x: p[k].x + ty / L * h, y: p[k].y - tx / L * h, c: e }); }
    }
    return build(c, smooth(A.concat(Z), true), true, opts(colour, opacity ? { mode: mode, opacity: opacity } : { mode: mode }, name, "pen"));
}
function ellipse(cx, cy, rx, ry) {
    var a = rx * 0.5523, b = ry * 0.5523;
    return [{ x: cx - rx, y: cy, l: [cx - rx, cy + b], r: [cx - rx, cy - b] }, { x: cx, y: cy - ry, l: [cx - a, cy - ry], r: [cx + a, cy - ry] }, { x: cx + rx, y: cy, l: [cx + rx, cy - b], r: [cx + rx, cy + b] }, { x: cx, y: cy + ry, l: [cx + a, cy + ry], r: [cx - a, cy + ry] }];
}
function oval(c, name, cx, cy, rx, ry, fill, o) { return build(c, ellipse(cx, cy, rx, ry || rx), true, opts(fill, o, name, "oval")); }
function box(c, name, x, y, w, h, round, fill, o) {
    var r = Math.min(round || 0, w / 2, h / 2), k = r * 0.5523, p, X = x + w, Y = y + h;
    function q(a, b, l, m, e, f) { return { x: a, y: b, l: [l, m], r: [e, f], k: true }; }
    if (!r) p = [q(x, y, x, y, x, y), q(X, y, X, y, X, y), q(X, Y, X, Y, X, Y), q(x, Y, x, Y, x, Y)];
    else p = [q(x + r, y, x + r - k, y, x + r, y), q(X - r, y, X - r, y, X - r + k, y), q(X, y + r, X, y + r - k, X, y + r), q(X, Y - r, X, Y - r, X, Y - r + k), q(X - r, Y, X - r + k, Y, X - r, Y), q(x + r, Y, x + r, Y, x + r - k, Y), q(x, Y - r, x, Y - r + k, x, Y - r), q(x, y + r, x, y + r, x, y + r - k)];
    return build(c, p, true, opts(fill, o, name, "box"));
}
// A finished part: base colour, details that a mask holds inside, outline on top.
// o: fill, line, width, inside: function(g){...}, tips: true (the outline runs inside the shape, so pointed ends stay sharp), noLine: true
// pts can also be a function(c, name, fill, o) that draws the shape, for example an oval
function part(c, name, pts, o) {
    o = o || {};
    var g = c.groupItems.add(); g.name = name;
    guard(name, function () {
        function draw(to, n, fill, more) { return typeof pts == "function" ? pts(to, n, fill, more) : shape(to, n, pts, fill, more); }
        var masked = o.inside || o.tips, m = masked ? g.groupItems.add() : g, k, ln = { line: o.line, width: o.width || 4 };
        if (masked) m.name = name + " colour";
        if (!draw(m, masked ? "Base" : name, o.fill, masked || !o.line || o.noLine ? null : ln)) { g.remove(); return; } // the fault is written down already
        if (!masked) return;
        INSIDE++;
        if (o.inside) guard("inside", function () { o.inside(m); });
        if (o.tips && o.line && !o.noLine) draw(m, "Outline", null, { line: o.line, width: ln.width * 2, tips: true, join: "sharp" });
        INSIDE--;
        var before = REC.length; k = draw(m, "Mask", null, null); REC.length = before; // the mask is not a shape of its own
        if (k.typename == "CompoundPathItem") k.pathItems[0].clipping = true; else k.clipping = true;
        m.clipped = true;
        if (o.line && !o.tips && !o.noLine) draw(g, "Outline", null, ln);
    });
    return g;
}
// live text. o: font (a name or a part of it), size, fill, align "left"|"center"|"right", tracking, leading, outline: true (turns it into shapes)
function text(c, name, str, x, y, o) {
    o = o || {}; step("text " + name);
    var it = c.textFrames.add(), a, f = null, i, big = (o.size || 60) * size(), b = B([x, y]), want = (o.font || "").toLowerCase().replace(/[\s-]/g, ""), n;
    it.contents = str; it.name = name;
    a = it.textRange.characterAttributes; // only after the words are in
    step("text style " + name);
    if (want) {
        for (i = 0; i < app.textFonts.length && !f; i++) { n = app.textFonts[i]; if (n.name.toLowerCase().replace(/[\s-]/g, "") == want || (n.family + n.style).toLowerCase().replace(/[\s-]/g, "") == want) f = n; }
        for (i = 0; i < app.textFonts.length && !f; i++) { n = app.textFonts[i]; if (n.name.toLowerCase().replace(/[\s-]/g, "").indexOf(want) === 0) f = n; }
        if (f) a.textFont = f; else NOTE.push('LOOK font "' + o.font + '" is not installed, "' + name + '" uses ' + a.textFont.name);
    }
    a.size = big; a.fillColor = rgb(o.fill || "#111111");
    if (o.tracking) a.tracking = o.tracking;
    if (o.leading) { a.autoLeading = false; a.leading = o.leading * size(); }
    step("text side " + name);
    it.textRange.paragraphAttributes.justification = o.align == "center" ? Justification.CENTER : (o.align == "right" ? Justification.RIGHT : Justification.LEFT);
    step("text place " + name); it.position = [0, 0];
    var g = it.geometricBounds, w = g[2] - g[0], p = P(b), px = p[0]; if (o.align == "center") px -= w / 2; if (o.align == "right") px -= w;
    it.position = [px, p[1]]; // y is the top of the text
    g = it.geometricBounds;
    step("text turn " + name);
    var turn = Math.atan2(T[1], T[0]) * 180 / Math.PI; if (Math.abs(turn) > 0.01 && T[0] * T[3] - T[1] * T[2] > 0) it.rotate(-turn);
    REC.push({ name: name, where: WHERE.join(" > "), kind: "text", fill: o.fill || "#111111", line: null, width: 0, size: big, box: [g[0] - OX, OY - g[1], g[2] - OX, OY - g[3]], text: str });
    if (o.outline) { var out = it.createOutline(); out.name = name; return out; }
    return it;
}

// every tool on its own: a fault in one shape costs only that shape
function safe(f) { return function () { var a = arguments; return guard(String(a[1]), function () { return f.apply(null, a); }); }; }
shape = safe(shape); line = safe(line); pen = safe(pen); oval = safe(oval); box = safe(box); text = safe(text);

// ---------------------------------------------------------------- end of a run, called by ai.mjs
function finish() {
    var i, f, r = { ok: true };
    if (DOC) {
        step("empty layers");
        for (i = DOC.layers.length - 1; i >= 0; i--) if (DOC.layers.length > 1 && !DOC.layers[i].pageItems.length && !DOC.layers[i].layers.length) { if (DOC.layers[i].name != "tmp") healed("empty layers removed"); DOC.layers[i].remove(); }
        step("selection"); DOC.selection = null;
        step("redraw"); app.redraw();
        step("fit in window"); try { app.executeMenuCommand("fitin"); } catch (e) { }
        step("document facts"); r.document = DOC.name; r.board = [BOARD.width, BOARD.height]; r.boardName = BOARD.name; r.bleed = !!BOARD.bleed; r.accept = BOARD.accept || []; r.images = DOC.rasterItems.length + DOC.placedItems.length;
        r.layers = []; for (i = 0; i < DOC.layers.length; i++) r.layers.push(DOC.layers[i].name);
        step("fingerprint"); if (!RUN.poses && !RUN.test) r.print = fingerprint(DOC); // a test sheet is thrown away: measuring thousands of shapes made Illustrator hang
        step("picture"); if (RUN.png) { r.png = picture(RUN.png, RUN.scale || 100); }
    }
    step("result"); if (FACE) r.expressions = FACE;
    if (CHAR.length) { r.parts = []; for (i = 0; i < CHAR.length; i++) r.parts.push({ name: CHAR[i].name, joint: CHAR[i].joint, parent: CHAR[i].parent, set: CHAR[i].set, is: CHAR[i].is, rest: CHAR[i].rest }); }
    r.records = REC; r.errors = ERR; r.healed = HEAL; r.notes = NOTE;
    f = new File(RUN.out); f.encoding = "UTF-8"; f.open("w"); f.write(toJson(r)); f.close();
    step("finished");
    return "done";
}
function picture(file, scale) {
    var o = new ExportOptionsPNG24(); o.artBoardClipping = true; o.antiAliasing = true; o.transparency = false; o.horizontalScale = scale; o.verticalScale = scale;
    DOC.exportFile(new File(file), ExportType.PNG24, o); return file;
}
