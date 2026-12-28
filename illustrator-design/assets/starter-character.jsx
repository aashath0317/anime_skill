// A complete character, ready to move: every part that can turn is a piece() with a joint. Read it, then replace the person with your own.
// Order = back to front. Names matter, an animation finds the parts by them: Body, Head, Upper arm L, Lower arm L, Hand ..., Upper leg L, Lower leg L, Foot L (L = left in the picture).
board({ name: "NAME", width: WIDTH, height: HEIGHT });

// Who: a young courier, quick and friendly. Big forms: soft hoodie, thin legs, heavy shoes. Own detail: one untied shoe lace.
var C = { ink: "#241C2B", skin: "#F3C19B", skinD: "#D9936F", skinL: "#201319", hair: "#7A3F27", hairD: "#552818", hoodie: "#2F8F83", hoodieD: "#1F6A66", cord: "#F4E7CF", jeans: "#3C4A78", jeansD: "#2A3459", shoe: "#F0B53C", shoeD: "#C98A22", sole: "#F7F1E6" };
place({ scale: Math.min(BOARD.width, BOARD.height) / 2000, around: [0, 0] }, function () {
    var S = skeleton({ height: 1700, heads: 5.6, x: 1000, top: 150 }), W = 6; // joints for a youth of 5.6 heads

    piece("Hair back", { joint: S.neck, parent: "Head" }, function (L) { part(L, "Hair back", "900,300 896,370 910,420* 926,404 940,446* 958,424 1000,430 1042,424 1060,446* 1074,404 1090,420* 1104,370 1100,300 1000,240", { fill: C.hairD, line: C.ink, width: W }); });
    piece("Neck", { joint: S.neck, parent: "Body" }, function (L) { part(L, "Neck", "955,400* 1045,400* 1050,520* 950,520*", { fill: C.skinD, line: C.ink, width: W }); });

    both(function (side) {
        limb("leg", side, {
            pts: "876,960 862,1100 846,1260 838,1370 836,1480 838,1600 834,1700* 916,1706* 926,1590 936,1480 946,1370 962,1240 984,1120 1000,1040", root: S.hip, middle: S.knee, end: S.ankle, fill: C.jeans, line: C.ink, width: W,
            inside: function (g) { shape(g, "Shade", "1010,1000* 960,1130 930,1290 916,1400 906,1560 894,1720* 1010,1720*", C.jeansD); pen(g, "Knee", "852,1372 884,1392 926,1384", C.ink, 5, "both"); pen(g, "Fold", "846,1640 880,1652 914,1640", C.ink, 5, "both"); }
        });
        piece("Foot" + sideName(side), { joint: S.ankle, parent: "Lower leg" + sideName(side) }, function (L) {
            part(L, "Shoe", "828,1694* 922,1694* 930,1760 928,1812 920,1846* 760,1846* 752,1816 772,1782 812,1756", { fill: C.shoe, line: C.ink, width: W, inside: function (g) { shape(g, "Shade", "890,1690* 884,1770 870,1850* 940,1850* 940,1690*", C.shoeD); shape(g, "Sole", "740,1818* 940,1818* 940,1860* 740,1860*", C.sole); line(g, "Edge of the sole", "750,1818 930,1818", C.ink, 4); shape(g, "Cuff", "820,1690* 930,1690* 930,1716* 820,1716*", C.sole); } });
            line(L, "Lace 1", "808,1768 838,1754 868,1758", C.sole, 7); line(L, "Lace 2", "790,1786 822,1772 854,1778", C.sole, 7);
            if (side == "right") line(L, "Untied lace", "806,1766 776,1752 752,1770 738,1800", C.sole, 6);
        });
    });

    piece("Body", { joint: S.waist }, function (L) {
        part(L, "Hoodie", "940,470 900,492 868,508 846,560 846,640 862,760 858,900 846,1010 858,1052 1000,1066 1142,1052 1154,1010 1142,900 1138,760 1154,640 1154,560 1132,508 1100,492 1060,470 1000,500", {
            fill: C.hoodie, line: C.ink, width: W, inside: function (g) {
                shape(g, "Shade", "1160,480* 1090,560 1080,760 1096,920 1060,1080* 1180,1080*", C.hoodieD); shape(g, "Shade of the hood", "880,500* 920,560 1000,588 1080,560 1120,500* 1000,440*", C.hoodieD);
                shape(g, "Hem", "830,1012* 1000,1030 1170,1012* 1170,1080* 830,1080*", C.hoodieD); line(g, "Line of the hem", "846,1012 1000,1028 1154,1012", C.ink, 4);
                line(g, "Pocket", "900,1012 924,876* 1076,876* 1100,1012", C.ink, 4); pen(g, "Fold", "866,752 896,784 906,826", C.ink, 6, "start");
            }
        });
    });
    both(function (side) {
        limb("arm", side, {
            pts: "794,560 772,612 736,664 690,712 650,756 606,800 560,846 512,892* 574,946* 620,898 670,846 716,808 754,772 800,712 846,652", root: S.shoulder, middle: S.elbow, end: S.wrist, round: 62, fill: C.hoodie, line: C.ink, width: W,
            inside: function (g) { shape(g, "Shade", side == "left" ? "860,640* 780,700 716,772 650,830 560,930* 600,970* 880,740*" : "790,540* 740,640 660,724 560,820 500,880* 470,840* 760,500*", C.hoodieD); pen(g, "Fold 1", "664,742 694,752 716,782", C.ink, 5, "both"); pen(g, "Fold 2", "806,640 780,668 748,680", C.ink, 5, "both"); }
        });
        hand(side, { at: S.wrist, from: S.elbow, size: 58, skin: C.skin, dark: C.skinD, line: C.ink, width: 5 });
        piece("Cuff" + sideName(side), { joint: S.wrist, parent: "Lower arm" + sideName(side) }, function (L) { part(L, "Cuff", "528,862* 590,922* 566,950 552,950* 494,892* 502,882", { fill: C.hoodieD, line: C.ink, width: W }); });
    });
    piece("Hood", { joint: S.neck, parent: "Body" }, function (L) {
        part(L, "Hood", "944,452* 900,470 876,506 900,548 960,574* 1000,540* 1040,574* 1100,548 1124,506 1100,470 1056,452* 1036,494 1000,508 964,494", { fill: C.hoodie, line: C.ink, width: W, inside: function (g) { shape(g, "Shade", "1040,440* 1030,520 1050,590* 1140,590* 1140,440*", C.hoodieD); } });
        line(L, "Cord left", "968,560 962,612 966,664", C.cord, 9); line(L, "Cord right", "1032,560 1040,604 1036,640", C.cord, 9);
    });

    // the head: form, ears, face, hair
    both(function (side) { piece("Ear" + sideName(side), { joint: [912, 350], parent: "Head" }, function (L) { part(L, "Ear", "920,322 898,316 886,336 892,366 908,388 922,384", { fill: C.skinD, line: C.ink, width: 5 }); }); });
    piece("Head", { joint: S.neck, parent: "Body" }, function (L) {
        part(L, "Head", "912,240* 1088,240* 1090,320 1086,362 1072,402 1046,434 1018,450 1000,454 982,450 954,434 928,402 914,362 910,320", { fill: C.skin, line: C.ink, width: W, inside: function (g) { shape(g, "Shade of the hair", "900,230* 1100,230* 1100,330* 1072,296 1040,284 1010,300 970,280 940,304 906,340*", C.skinD, { opacity: 60 }); } });
    });
    // eyes, brows, mouth and marks (blush, sweat, tears) in one: every expression is a combination of them. "only" keeps the file small, without it all 36 are drawn
    expressions({ at: [1000, S.eyes + 14], gap: S.pupils + 4, mouthAt: [1000, S.mouth + 4], skin: C.skin, dark: C.skinD, line: C.ink, iris: "#3E7C5A", irisDark: "#1D3F33", irisLight: "#7DB98C", brow: C.hairD, browWeight: 1.25, wing: 0.1, tall: 1.12, tilt: -2, mouthSize: 0.92, lips: false, neck: S.neck, rest: "soft smile",
        only: ["calm", "soft smile", "happy", "laughing", "embarrassed", "determined", "furious", "surprised", "afraid", "sad", "crying", "eyes closed"] });
    nose({ at: [1000, S.nose + 4], size: S.pupils, kind: "soft", dark: C.skinD, line: C.skinL });
    piece("Hair front", { joint: S.neck, parent: "Head" }, function (L) {
        part(L, "Tuft", "996,170* 1000,122 1034,96* 1030,124 1046,170*", { fill: C.hair, line: C.ink, width: W, tips: true });
        part(L, "Hair", "896,344* 884,300 886,250 906,200 944,160 990,140 1040,138 1084,158 1114,200 1122,256 1112,310 1104,344* 1094,312 1084,286* 1080,312 1062,334* 1058,302 1042,278* 1030,306 1002,330* 1004,300 994,276* 972,304 938,322* 946,298 940,280* 922,300 912,322", {
            fill: C.hair, line: C.ink, width: W, tips: true, inside: function (g) { shape(g, "Shade", "1130,180* 1080,220 1050,270 1040,330* 1130,360*", C.hairD); pen(g, "Shine", "930,214 968,186 1014,178", "#B5694A", 13, "both"); pen(g, "Strand 1", "1000,182 990,226 994,276", C.ink, 6, "end"); pen(g, "Strand 2", "1050,184 1052,232 1042,278", C.ink, 6, "end"); }
        });
    });
});
