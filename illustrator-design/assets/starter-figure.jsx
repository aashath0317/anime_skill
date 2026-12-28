// Idea: IN ONE SENTENCE: who is it, what does the body do, where does the wind come from
// This is only an example of the way: pose first, then every part from far to near. Change the pose, the clothes, the face and the colours. Laws: references/causes.md
board({ name: "NAME", width: WIDTH, height: HEIGHT });
var C = { ink: "#1B1722", coat: "#3F6F73", coatD: "#2B5157", lining: "#1F4147", dark: "#56505E", darkD: "#3D3847", red: "#C4472F", redD: "#8E2E22", skin: "#F7CFAE", skinD: "#DDA280", boot: "#6A4A38", bootD: "#4A3227", trim: "#E3B45A", hair: "#46323A", hairD: "#2F2027" };
var P = FORM.pose({ look: 38, lean: 10, hands: { R: "knee", L: [225, 775, 130] }, grip: { L: "point" }, feet: { R: "front", L: "kneel" }, head: { turn: 10 }, wind: [-1.7, -0.1] }, { x: WIDTH * 0.48, ground: HEIGHT * 0.90, height: HEIGHT * 1.05 }), k = P.k, H = P.head, LW = 2.7 * k;
var COAT = { fill: C.coat, shade: C.coatD, line: C.ink, width: LW }, LEGS = { fill: C.dark, shade: C.darkD, line: C.ink, width: LW, w: 28 * k, tuck: 1, into: 95 }, BOOT = { fill: C.boot, shade: C.bootD, line: C.ink, width: LW, up: 95, wide: 26 }, RED = { fill: C.red, shade: C.redD, line: C.ink, width: LW }, SKIN = { fill: C.skin, shade: C.skinD, line: C.ink, width: LW * 0.8, fold: "#8A4F43" }, HAIR = { fill: C.hair, shade: C.hairD, line: C.ink, width: LW };
var SLEEVE = clothCopy(COAT, { w: 23 * k, cuff: { len: 34 * k, trim: 8 * k, trimFill: C.trim }, hand: SKIN });

layer("Ground", function (c) { shape(c, "Ground", "0,0* WIDTH,0* WIDTH,HEIGHT* 0,HEIGHT*", "#DCE6EA"); });
layer("Figure", function (c) {
    function lock(n, a, v, d, len, w) { clothEnd(c, "Lock " + n, H.at(a, v), d, len * k, [[0, w * k], [0.35, w * 0.9 * k], [1, 0]], clothCopy(HAIR, { wind: P.wind, light: 1.5 })); }
    clothOrder(P, {
        behind: function () {
            var n = P.neck.p; lock(1, -160, 0.50, [-1, 0.5], 150, 22); lock(2, -168, 0.70, [-1, -0.1], 215, 30); lock(3, -165, 0.62, [-1, 0.2], 185, 26);
            clothEnd(c, "Scarf end, long", [n[0] - 34 * k, n[1] + 8 * k], [-1, 0.5], 300 * k, [[0, 13 * k], [0.6, 20 * k], [1, 25 * k]], clothCopy(RED, { wind: P.wind, light: 1.3, cut: 0.5 }));
            clothEnd(c, "Scarf end, short", [n[0] - 30 * k, n[1] - 4 * k], [-0.8, -0.3], 190 * k, [[0, 11 * k], [0.6, 17 * k], [1, 22 * k]], clothCopy(RED, { wind: [-1.2, -0.6], light: 1.5, cut: -0.4 })); // two ends never fly alike
        },
        coatBack: function () { clothCoat(c, "Coat, back", P, "back", clothCopy(COAT, { len: 235, inside: C.coatD, insideShade: C.lining })); },
        coat: function (s) { clothCoat(c, "Coat " + s, P, s, clothCopy(COAT, { len: 225, trim: 10 * k, trimFill: C.trim })); },
        leg: function (s) { clothLeg(c, "Leg " + s, P.leg[s], LEGS); clothBoot(c, "Boot " + s, P.leg[s], BOOT); },
        hips: function () { clothHips(c, "Hips", P, LEGS); },
        trunk: function () {
            clothTrunk(c, "Trunk", P, clothCopy(COAT, { loose: 1.08, to: 592, inside: function (m) { // the coat closes in the middle of her body, wherever that looks
                var U = [812, 780, 728, 670, 625, 592], i, L = []; for (i = 0; i < U.length; i++) L.push(P.skin(U[i], 2, 6)); pen(m, "Opening", FORM.text(L), C.ink, LW * 0.8, "end");
            } }));
        },
        belt: function () { clothBelt(c, "Belt", P, clothCopy(BOOT, { loose: 1.12 })); },
        arm: function (s) { clothArm(c, "Arm " + s, P.arm[s], SLEEVE); },
        neck: function () { clothWrap(c, "Scarf", FORM.add(P.neck.p, P.neck.d, 5 * k), P.neck.d, 43 * k, clothCopy(RED, { turns: 2, high: 0.44, sag: 0.8, front: Math.sin(H.turn * Math.PI / 180) }), function (g) { clothNeck(g, "Neck", P, SKIN); }); },
        head: function () {
            var j, e, w; clothHead(c, "Head", P, SKIN);
            for (j = -1; j < 2; j += 2) { e = H.at(25 * j, 0.45); if (!e.seen) continue; w = Math.max(0.35, Math.cos((H.turn + 25 * j) * Math.PI / 180)); oval(c, "Eye", e[0], e[1], 8 * k * w, 11 * k, C.ink); pen(c, "Brow", FORM.text([H.at(12 * j, 0.555), H.at(26 * j, 0.60), H.at(40 * j, 0.58)]), C.ink, 5 * k, "both"); }
            pen(c, "Mouth", FORM.text([H.at(-12, 0.165), H.at(2, 0.15), H.at(14, 0.17)]), C.ink, 2.8 * k, "both");
            // hair: hair line, temple, in front of the ear, nape, round the back, over the top
            clothSolid(c, "Hair", [H.at(38, 0.74), H.at(8, 0.79), H.at(-22, 0.71), H.at(-48, 0.60), H.at(-70, 0.46), H.at(-84, 0.28).concat([1]), H.at(-104, 0.34, 3), H.at(-128, 0.33, 7), H.at(-152, 0.44, 11), H.at(-170, 0.62, 13), H.at(-172, 0.80, 13), H.at(-168, 0.92, 12), FORM.add(H.at(0, 1), [-6 * k, -10 * k]), H.at(28, 0.945, 10), H.at(46, 0.85, 8)], clothCopy(HAIR, { push: 0.14 }));
        }
    });
});
