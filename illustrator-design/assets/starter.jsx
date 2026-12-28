// An example of every tool. Read it, then replace all of it with your own drawing.
// Coordinates: x to the right, y down, from the top left corner. "x,y" is a smooth point, "x,y*" a corner. Later things lie on top.
board({ name: "NAME", width: WIDTH, height: HEIGHT });

var W = BOARD.width, H = BOARD.height;
var C = { ground: "#F3E3CC", ink: "#2B1F2E", clay: "#D9693B", clayD: "#A9482A", leaf: "#4E9A6B", leafD: "#2F6F52", light: "#FFF4DF", bloom: "#F2B632" };

layer("Ground", function (L) { box(L, "Ground", 0, 0, W, H, 0, C.ground); });

// place: draw round simple numbers, then put the whole thing where it belongs
place({ x: W / 2, y: H / 2, scale: Math.min(W, H) / 1000 }, function () {
    layer("Leaves", function (L) {
        // both: the left side is written, the right side is its mirror image
        both(function (side) {
            // tips: the outline runs inside, so the pointed end stays sharp
            part(L, "Leaf " + side, "-20,140* -130,60 -230,-110 -250,-270* -140,-190 -50,-60 0,120*", {
                fill: C.leaf, line: C.ink, width: 7, tips: true, inside: function (g) {
                    shape(g, "Shade", "-20,140* -80,20 -160,-120 -250,-270* -100,-200 30,-20 30,140*", C.leafD);
                    pen(g, "Vein", "-22,110 -110,-40 -225,-235", C.ink, 7, "start");
                }
            });
        }, 0);
        part(L, "Middle leaf", "-60,150* -95,-60 -70,-240 0,-380* 70,-240 95,-60 60,150*", {
            fill: C.leaf, line: C.ink, width: 7, tips: true, inside: function (g) { shape(g, "Shade", "0,-380* 20,-200 10,0 20,160* 120,160* 120,-380*", C.leafD); }
        });
    });
    layer("Pot", function (L) {
        part(L, "Pot", "-150,130* 150,130* 118,340 90,362 -90,362 -118,340", {
            fill: C.clay, line: C.ink, width: 7, inside: function (g) { shape(g, "Shade", "60,120* 40,240 20,400* 170,400* 170,120*", C.clayD); pen(g, "Shine", "-112,205 -104,255 -94,300", C.light, 9, "both"); }
        });
        part(L, "Rim", function (c, n, fill, o) { return box(c, n, -172, 92, 344, 62, 18, fill, o); }, { fill: { from: C.clay, to: C.clayD, angle: 0 }, line: C.ink, width: 7 });
    });
    layer("Bloom", function (L) {
        for (var i = 0; i < 6; i++) place({ turn: i * 60, around: [150, -230] }, function () { part(L, "Petal", "150,-245* 126,-285 150,-322 174,-285", { fill: C.bloom, line: C.ink, width: 6 }); });
        oval(L, "Middle", 150, -230, 24, 24, C.clay, { line: C.ink, width: 6 });
        line(L, "Smile", "138,-228 150,-218 162,-228", C.ink, 4);
    });
});
