// Expressions: brows, eyes, mouth and marks change TOGETHER. Curves measured on 36 anime faces of one character.
// expressions({...}) builds four sets of pieces: "eyes", "brows", "mouth", "marks". One expression = one version of each set (EXPR). The list goes to parts.json.
// Eyes: 0,0 = pupil of the calm eye, outer corner on the left (-26), inner corner on the right (19). Mouth: 0,0 = middle of the closed mouth. Unit = distance of the pupils / 81.2

// up = upper edge of the lash, top = upper edge of the opening, bot = lower lid, o = outer tip, i = inner tip, iris [x, y, rx, ry], p = size of the pupil, hl = big light
var FACE = null;
var EYES = {
    calm: { up: "-20.5,-8.7 -12.4,-10.7 -2,-10.2 8,-8", top: "-18.2,-4* -9,-6 1,-6.4 9.5,-4", bot: "-14.2,4.5 -9,7.5 -1,8.8 9,8.2", o: [-26.5, -6.2], i: [19.2, 3.2], iris: [0, -2.6, 9.8, 9.8] },
    warm: { up: "-20,-8 -12.9,-9.9 -3.5,-10.2 7.8,-8.6", top: "-17,-2.6* -9,-4.6 0,-5.2 9,-4.9", bot: "-14,4 -9,6.8 -1,7.4 9,7.3", o: [-26.2, -3.6], i: [18.8, 2.6], iris: [0.2, -0.8, 9.8, 9.6], p: 4 },
    bright: { up: "-19.5,-10 -12.8,-14.2 -0.3,-15.1 9.8,-12.4", top: "-17.8,-5.5 -11.5,-9.2 -0.2,-11.1 9.8,-9.2", bot: "-16.5,5.8 -10.2,11 -0.2,13.2 8.5,12.4 14.8,6", o: [-26.5, -4], i: [18.2, 1.4], iris: [0.6, 0.8, 10, 11], p: 4.2, hl: 3.2 },
    wide: { up: "-19.5,-9.6 -12.4,-14.8 -1.8,-15.8 9.5,-12.6", top: "-18.2,-4 -13,-9.4 -1.8,-11.6 8.2,-9", bot: "-16.8,6 -9.9,11.6 -0.5,13.4 9.5,12 15.6,5.4", o: [-26.5, -5.2], i: [18.2, 0.4], iris: [0.5, 0.5, 9.4, 9.8], p: 3.6, hl: 2.6 },
    shocked: { up: "-19,-9.6 -11,-15.9 -0.4,-18.4 10.2,-15.9", top: "-17.9,-4 -11,-11.5 -0.4,-14.2 10.2,-11.5 16.4,-4", bot: "-17.2,4.8 -9.8,11 -0.4,12.5 11.5,9.8 16.8,2.6", o: [-26, -5.2], i: [19, -0.9], iris: [2.4, -0.9, 5, 5.2], p: 1.6, hl: 0 },
    afraid: { up: "-19.5,-8.4 -11.5,-14 -0.2,-15.2 9.8,-12.8", top: "-18,-2.6 -11.5,-9 -0.2,-11.2 9.8,-9", bot: "-17.6,6 -10.2,12.6 -0.2,13.8 11,11.4 16.4,4", o: [-26.5, -3], i: [18.5, 0.8], iris: [2.2, 0.8, 6.6, 6.8], p: 2.5, hl: 1.7 },
    worried: { up: "-19.5,-7.6 -10.8,-11.5 -0.8,-12.5 10.5,-9.6", top: "-18,-1.5* -10.8,-5.9 -0.8,-8.4 9.2,-6.2", bot: "-15.1,6.6 -9.5,10.4 -0.8,11.6 10.5,10.4 15.4,5", o: [-26.2, -4], i: [19, 2.2], iris: [0.2, 0, 9.8, 10], p: 3.8, hl: 2.3 },
    sharp: { up: "-20,-12.4 -12.4,-14.1 -1.8,-13.8 9.5,-10.4", top: "-18.2,-6* -9.9,-8.5 -0.5,-9.5 8.2,-6.6", bot: "-14.2,2.1 -9.2,5.9 -0.5,7.1 9.5,6.5", o: [-26.5, -9.8], i: [18.9, 1.2], iris: [0, -4.4, 9.8, 9.4] },
    fierce: { up: "-19.6,-9 -11.5,-10.6 -0.2,-10.2 7.2,-7.9", top: "-18.4,-4.1* -9,-6.6 1,-6.6 9.8,-3.5", bot: "-14,6.2 -9,9.2 -0.2,10.5 12.2,9.4", o: [-26.5, -6.6], i: [19.1, 4.6], iris: [0.4, -0.8, 9.8, 9.6], p: 3.8 },
    glare: { up: "-21,-9.6 -14.8,-9.5 -3.5,-9.5 9,-8.2", top: "-17.9,-4.5* -9.8,-5.4 0,-5.4 9,-4.8", bot: "-12.9,3 -6,5.5 2.8,5.9 11.5,3.8", o: [-26.2, -7], i: [18.8, 0.5], iris: [0.2, -5.6, 9.6, 9], p: 3 },
    half: { up: "-20.6,-3.6 -13.2,-3.8 -0.8,-4.1 13,-3.2", top: "-18,0.9* -9.5,0.5 0,0.2 10.5,0", bot: "-13.8,7 -8,9.4 -0.8,10.5 10.5,9.2", o: [-26.2, -1.2], i: [19, 3.8], iris: [-0.1, -2, 9.8, 9.4], p: 3.6 },
    narrow: { up: "-20,-8.6 -10.8,-9.5 -0.8,-9.2 10.5,-7.4", top: "-18.2,-4.5* -9.5,-5.2 0,-5.2 9.2,-4.9", bot: "-13.9,1.4 -8.2,3.2 0.5,3.5 11.8,2.6", o: [-26.2, -6.8], i: [18.6, 1], iris: [0, -3.4, 9.2, 8.8] },
    squint: { up: "-19,-5.4 -13.5,-5 -3.5,-4.8 9,-2.9", top: "-17.2,0.5* -9.1,-0.4 0,-0.6 9,-0.6", bot: "-13.5,5.9 -6,7.1 5.2,6.8 14,7", o: [-26.2, -2], i: [19.2, 7.1], iris: [0.2, 2.2, 9, 8] },
    disgust: { up: "-20,-6.6 -11.5,-8 -0.2,-8.4 11,-5.9", top: "-17.1,-1.8* -9,-3.4 1,-4.2 12.2,-2.5", bot: "-13.4,4.8 -7.8,7 1,7.5 13.5,6.4", o: [-26.5, -4.2], i: [19.1, 4.1], iris: [1, -0.2, 9.4, 9] },
    heavy: { up: "-20,-5.4 -12.4,-7.4 0.1,-8 13.2,-7.4", top: "-18.2,-0.2* -9.9,-2.4 0.1,-4 10.8,-3", bot: "-14.2,4.5 -8,7.2 0.8,7.6 12,6", o: [-26.5, -2.4], i: [18.9, 1.8], iris: [0.4, 0, 9.8, 9.6], p: 3.8 },
    tired: { up: "-20,-4.6 -12,-5.8 -0.8,-6.1 13,-5.2", top: "-18,1.8* -9.5,-1.1 0,-1.6 10.5,-1.8", bot: "-13.2,6.4 -7,8.2 0.5,8.2 11.8,6.4", o: [-26.2, -2], i: [19, 1.8], iris: [0.1, -2.8, 9.6, 9.2], p: 3.2 },
    drowsy: { up: "-19.2,1.5 -10,2.2 -0.5,2.5 13.2,1.8", top: "-16.8,6.2* -8,5.9 1,5.8 9.5,5.5", bot: "-13,9.6 -6,10.4 0.8,10.5 13.2,8.8", o: [-26.1, 4.2], i: [18.5, 5.9], iris: [0, 3.4, 9.6, 8], p: 3.2, hl: 0 },
    wet: { up: "-19.6,-6.6 -11,-12.4 -0.4,-13.6 10.2,-10.5", top: "-18.4,-0.4 -12.2,-6.1 -0.4,-9.2 10.2,-6.1", bot: "-16,5.8 -8.5,10 1.5,10.2 10.2,8.9 15,4.4", o: [-26.2, -2], i: [18.4, 0.6], iris: [0.2, 0, 10.6, 10.8], p: 4.6, hl: 4.2, wet: true },
    lookOut: { up: "-19.4,-5.4 -10.8,-9 -0.8,-9.6 10.5,-7.1", top: "-18.2,0.4 -12,-4 -0.8,-5.9 10.5,-3.8", bot: "-15.8,9.1 -9.5,13.8 -0.8,14.6 10.5,12.7 16.4,6", o: [-26.2, -2.1], i: [18.6, 4.8], iris: [-7, 4.1, 8.2, 9.4], p: 3.6, hl: 2.4 },
    lookIn: { up: "-19.4,-5.4 -10.8,-9 -0.8,-9.6 10.5,-7.1", top: "-18.2,0.4 -12,-4 -0.8,-5.9 10.5,-3.8", bot: "-15.8,9.1 -9.5,13.8 -0.8,14.6 10.5,12.7 16.4,6", o: [-26.2, -2.1], i: [18.6, 4.8], iris: [8, 4.1, 8.2, 9.4], p: 3.6, hl: 2.4 },
    down: { up: "-21,-4 -9.8,-3 6.5,-2.1 16.5,-0.9", top: "-17.9,0.8* -9.8,1.2 0,1.2 9,1.2", bot: "-13.5,7.9 -8.5,10.4 1.5,10.8 12.8,8.8", o: [-26.2, -1.5], i: [18.8, 4.8], iris: [0.9, 5.6, 9.2, 8.6], p: 3.4 },
    // closed eyes: one band, small lashes at the outer end
    closed: { band: "-22,6 -14,6.2 -6,7.8 2,8 10,6.4 15,5.2 18.6,7", w: 5.6, ticks: ["-18.5,2.6 -16,4.4 -13,6.4", "-17.6,10.4 -14.6,9 -11.6,7.6", "-10.4,12.2 -8,10.6 -5.6,8.6"], crease: "-1,2.6 7,1.8 14,2" },
    happy: { band: "-20.6,4 -14,-0.6 -8,-2.8 0,-3.6 8,-2.2 14,1 18.6,4.6", w: 5.6, ticks: ["-25.6,0 -21.6,0.6 -18,2.4", "-19.6,-4.6 -16,-2.8 -13,-1.2", "-11.2,-7.2 -9,-5.2 -7,-3.4"], crease: "0,-8.4 8,-8.2 15,-4" },
    tight: { band: "-22.8,2.2 -14,1.4 -2,1.6 8,3.4 14,5.8 18.8,8.2", w: 5.4, ticks: ["-17.4,-1 -14.6,0.4 -12,1.4", "-19.4,6.6 -16.6,5 -13.6,3.4"], crease: "-2,-3.2 8,-1.8 17,2" },
    crying: { band: "-20,4.4 -12,1 -4,-0.6 4,0.2 12,2.2 18.4,5.6", w: 5.4, ticks: ["-25.4,4 -21.6,4 -18.4,3.4", "-19.4,-0.6 -16.4,0.6 -13.6,1.6", "-12.4,-3.4 -10,-1.8 -7.6,-0.4", "-18,7 -15.4,5 -13,3"], crease: "-6,-4 4,-5.8 17,-2" }
};
// middle line of the brow, outer end to inner end, w = weight
var BROWS = {
    calm: ["-22,-23.6 -10,-22.2 0,-19.6 10,-16.8 19,-14 24,-12.6", 4.6], soft: ["-21.6,-22 -9.8,-25.2 6.5,-26.5 16.5,-25 23,-22.4", 4.4], up: ["-20,-27 -10,-30.5 5,-32.4 14,-31 21,-27.6", 4.4], high: ["-20,-28 -10,-32.6 4,-34.6 14,-32 22,-27.8", 4.2], laugh: ["-21,-24.5 -10,-28 4,-29.4 14,-28 21.5,-24.6", 4.4],
    firm: ["-22,-26 -10,-24.4 0,-20.4 10,-16.4 20,-12.6 25,-11", 5], cold: ["-20,-24.6 -8,-24.5 4,-22.6 14,-21 24,-18", 4.4], furious: ["-21,-24 -10,-21.6 0,-16 10,-10.2 18,-6.2 25,-3.6", 5.8], attack: ["-21,-25 -10,-23 0,-18 10,-13.4 18,-10 25,-7.8", 5.4], pressed: ["-21,-21.4 -9,-20.2 3,-16.2 14,-13 25,-11.6", 5], hurt: ["-20,-20.4 -8,-18.8 4,-14.4 15,-10.6 25,-10.4", 5],
    afraid: ["-21,-21.5 -10,-25.4 4,-26 14,-27.4 24,-32", 4.4], worried: ["-21,-21 -10,-23.4 4,-23.4 14,-24.8 24,-28.8", 4.4], sad: ["-23,-17.5 -10,-21.6 4,-22.8 14,-24.4 24,-28.8", 4.4], cry: ["-24,-13.4 -10,-19 2,-20.6 14,-23.8 23.4,-29", 4.6], sleepy: ["-22,-20 -10,-24 2,-26 14,-27 23,-25", 4], flat: ["-20,-24 -8,-26 6,-26 16,-25.4 24,-25", 4.2],
    lower: ["-22,-24 -10,-21.6 2,-17.4 14,-14.8 24,-15", 4.8], raised: ["-21,-28.8 -10,-29.4 2,-25.8 14,-20.6 25,-17.6", 4.8], shocked: ["-19,-28 -8,-31.4 4,-32.6 14,-33.6 22,-36.4", 4.2]
};
// mouths. half = right half from the top middle to the bottom middle (the left one is its mirror image), full = the whole outline. teeth, low (lower teeth), tongue in the same way
// grit = clenched teeth with the line between them. line = strokes of a closed mouth, thick end first. lip = height of the shade under the lower lip, arch = bent upwards
var MOUTHS = {
    calm: { line: ["-19.5,0.6 -10,-0.4 -2.2,-0.3", "19.5,0.6 10,-0.4 2.2,-0.3"], lip: 9.4 }, press: { line: ["-20.4,-0.4 -10,-2 -1.6,-2", "20.4,-0.4 10,-2 1.6,-2"], lip: 7.4 },
    smile: { line: ["-23,-5 -20,-2.8 -11,-1 -2.6,-0.2", "23,-5 20,-2.8 11,-1 2.6,-0.2"], lip: 8.4 }, faint: { line: ["-21,-2.6 -15,-0.6 -2.6,0.8", "21,-2.6 15,-0.6 2.6,0.8"], lip: 9.8 },
    smirk: { line: ["-23,-1.6 -18,0.2 -7,0.2 -1,-0.2", "31,-9 27,-7.4 20,-4 11,-1.6 2,-0.4"], more: ["27.6,-10.4 31.6,-10.2 33,-7.8"], lip: 8.4 }, wavy: { line: ["-20.6,2.4 -16,0 -12,0.6 -8,2 -3,1.4", "20.6,2.4 16,0 12,0.6 8,2 3,1.4"], lip: 10 },
    crooked: { line: ["-19,1.6 -13,-1.6 -5,-3.4 -1,-4", "23,-2.4 18,-6 12,-7.2 5,-5.6"], fold: "24.6,-15 27.6,-10 29,-5", lip: 5.4, arch: true }, sad: { line: ["-19,2.6 -13,-0.8 -6,-1.9 -2,-1.9", "19,2.6 13,-0.8 6,-1.9 2,-1.9"], lip: 7.4, arch: true }, tremble: { line: ["-22,0.4 -17,-2.6 -10,-3.2 -4,-2.6", "22,0.4 17,-2.6 10,-3.2 4,-2.6"], lip: 6, arch: true, chin: true },
    doubt: { line: ["-15,3.4 -7,0.8 1,-0.7"], full: "1.2,-0.8* 7,-2.8 12.4,-4.2 17,-2 19.4,0.9* 13,-0.4 7,-0.2", teeth: "4,-1.6* 12.4,-3 16.4,-0.8* 10,-0.8", lip: 9.4 },
    happy: { half: "0,-8.8 12,-8.7 25.5,-8.2* 20,0.4 11,7.4 0,9.5", teeth: "0,-8.2 20.6,-7.4* 11,-3.8 0,-2.8", tongue: "0,-2 12,-0.6 17.6,3 12,7.6 0,9.3", lip: 16.6 }, laugh: { half: "0,-13.8 16,-13.6 29.4,-12.6* 24,-1.4 14,9 0,12.7", teeth: "0,-13 25,-11.4* 13,-6.6 0,-5.4", tongue: "0,-5 14,-3.4 21.6,1.2 14,8.6 0,12.2", lip: 20 },
    grit: { half: "0,-7 12,-8.3 20,-8.7 26,-3.6 27.4,1.4 24,7 18,9.1 0,8.5", grit: 1, lip: 16 }, gritSmall: { half: "0,-5.6 12,-6.2 19,-6.6 25,-1.6 26.4,2.4 22,6.7 12,6.9 0,6.1", grit: 0.86, lip: 14.6 }, chatter: { half: "0,-4.2 9,-4.8 14,-5.2 20,-1.6 22.8,2.4 19.6,4.9 8,4.6 0,3.8", grit: 0.7, lip: 12.6 },
    sneer: { full: "-21.6,2.4 -18,-3.4 -13,-5.6 -1,-5.8 7,-7.6 14,-9.8 20,-6.6 25.4,1 23,4.4 15,4.7 1,3.5 -11,4.5 -19,4.9", grit: 0.8, fold: "14,-31 20,-26 24.4,-18", lip: 11.4 },
    shout: { half: "0,-14 10,-14.4 17.6,-14.2 22,-7.6 25.4,2.4 24,11.4 16,21.4 6,25.4 0,25.7", teeth: "0,-13.2 16.4,-13* 18.4,-10.6 14,-8.6 0,-7.2", tongue: "0,2.4 9,1.4 15.4,4 17.4,8.4 14.8,14.4 8,19.2 0,19.8", low: "0,31 12,29 25,21 31,9 30,3* 21.4,3* 18.9,5.4 18.4,9.6 15.8,15.4 10.8,18.9 4,20.4 0,20.5", back: 1, lip: 31 },
    scream: { half: "0,-11.6 9,-12.2 14,-10.6 20,0.4 22,7.4 19,13.4 12,15.7 0,16.1", teeth: "0,-10.8 12,-10.4* 13.4,-8.4 0,-6.2", tongue: "0,1.4 9,0.4 14.2,3.2 15.2,6.8 11.2,10.6 0,11.7", low: "0,22 14,21 25,14 27,2.6* 19,2.6* 16.8,5 16,8.2 11.8,11.4 5,12.3 0,12.4", lip: 22.4 },
    gasp: { half: "0,-6.4 6,-5.6 11,-1.6 13.4,4 10,9.6 5,11.9 0,12.5", teeth: "0,-5.8 7.6,-3.8* 4,-2.4 0,-2", tongue: "0,2.4 7,3.4 11.4,6.6 8,10.6 0,12.1", lip: 19 }, parted: { half: "0,-2.4 7,-2.4 12,-0.6 16.4,2.4* 8,3.4 0,3.4", teeth: "0,-1.8 9,-1.6 11.6,0.8 8,2.6 0,2.8", lip: 12 },
    sob: { half: "0,-8.6 10,-9.7 18,-10.1 25,-4.6 28.4,2.4 26,7.1 20,7.7 10,5.5 0,4.3", teeth: "0,-8 19,-9* 21.6,-6.6 12,-5 0,-4", tongue: "0,-3.6 13,-2.6 20,2 12,4.4 0,3.8", corners: "9,6* 19,3.4 22.4,0.2* 28,-0.6 30,6 22,11 12,9", lip: 12.4, arch: true }, slack: { half: "0,-4.4 9,-4.2 16,0.4 19,5 17,7.5 8,8.1 0,7.9", teeth: "0,-3.8 12,-2.4* 5,-0.5 0,-0.3", tongue: "0,1 11,2 15.4,5.4 8,7.6 0,7.6", lip: 15 },
    yawn: { half: "0,-1 6,-0.4 13.4,3.6* 11,5.8 0,6.5", tongue: "0,1 8,1.6 10.4,4 7,5.8 0,6.1", lip: 14 },
    ah: { half: "0,-11.1 8,-10.9 14,-6.6 20,2.4 19,8.4 13,15 6,17.9 0,18.5", teeth: "0,-10.4 12.4,-8.6* 6,-6.4 0,-5.9", tongue: "0,1 7,0.4 12.2,3 13.5,6.8 10,11.4 0,13.1", low: "0,25 11,23 21,15 25,1.8* 17.4,1.8* 15.2,4.2 14.4,8 10.6,12 5,13.6 0,13.8", lip: 24.4 }, ee: { half: "0,-7.1 14,-7.1 28.6,-6.8* 22,0.6 12,5.2 0,6.5", grit: 0.9, lip: 13.4 },
    oh: { half: "0,-9.5 7,-8.9 12,-3 15,2.4 12,9 6,13.1 0,14.1", teeth: "0,-8.8 8.4,-7* 4,-5.4 0,-5.2", tongue: "0,2.4 7,3.4 11.6,7 7,12.4 0,13.6", lip: 21.4 }, oo: { half: "0,-3.1 3.2,-3 5.6,-1 8,0.8* 4.6,3.4 2.2,4.6 0,4.8", pout: ["0,-7.6 3.4,-8.5 6.8,-7.2 9.8,-3.2 11.6,1.5* 8,0.6 0,-1", "0,1* 8,0.8 11.6,1.3* 11.4,5.4 9.4,9.4 6,12 0,12.8"], lip: 13, lipWide: 6.6 }, eh: { half: "0,-6.5 12,-6.1 23.4,-1.9* 17,5.2 8,8.9 0,9.5", teeth: "0,-5.8 15.6,-3.8* 8,-1.6 0,-1.4", tongue: "0,0.6 13,1 16.6,3 9,8 0,9", lip: 16.4 }
};
// [eyes, brows, mouth, marks]; "a/b" = left eye of the picture / right eye
var EXPR = {
    calm: ["calm", "calm", "calm", ""], "soft smile": ["warm", "soft", "smile", "glow"], happy: ["bright", "up", "happy", "glow"], laughing: ["happy", "laugh", "laugh", "glow"], smirk: ["half", "raised/calm", "smirk", ""], embarrassed: ["lookIn/lookOut", "worried", "wavy", "blush"],
    determined: ["sharp", "firm", "calm", "focus"], "cold glare": ["glare", "cold", "press", ""], annoyed: ["narrow", "lower/raised", "crooked", "focus"], furious: ["fierce", "furious", "grit", "rage"], "battle shout": ["fierce", "attack", "shout", "focus"], pain: ["tight/squint", "hurt", "gritSmall", "pinch"],
    surprised: ["wide", "high", "gasp", ""], shocked: ["shocked", "shocked", "scream", "dread"], afraid: ["afraid", "afraid", "chatter", "sweat"], worried: ["worried", "worried", "parted", ""], confused: ["calm/worried", "lower/raised", "doubt", ""], disgusted: ["disgust", "pressed", "sneer", "pinch"],
    sad: ["heavy", "sad", "sad", ""], "about to cry": ["wet", "afraid", "tremble", "tears"], crying: ["crying", "cry", "sob", "streams"], exhausted: ["tired", "sad", "slack", "worn"], sleepy: ["drowsy", "sleepy", "yawn", ""], peaceful: ["closed", "soft", "faint", ""],
    "says ah": ["calm", "calm", "ah", ""], "says ee": ["calm", "calm", "ee", ""], "says oh": ["calm", "calm", "oh", ""], "says oo": ["calm", "calm", "oo", ""], "says eh": ["calm", "calm", "eh", ""], "says m": ["calm", "calm", "press", ""],
    "eyes wide": ["wide", "up", "calm", ""], "eyes half": ["half", "flat", "calm", ""], "eyes closed": ["closed", "flat", "calm", ""], "looks left": ["lookOut/lookIn", "calm", "calm", ""], "looks right": ["lookIn/lookOut", "calm", "calm", ""], "looks down": ["down", "cold", "calm", ""]
};
function halfShape(s) { // the right half becomes the whole outline
    var a = s.split(/\s+/), i, l = []; for (i = a.length - 2; i > 0; i--) l.push(a[i].charAt(0) == "-" ? a[i].substr(1) : "-" + a[i]); return a.concat(l).join(" ");
}
// two colours mixed, k = share of the second
function mix(a, b, k) { var r = "#", i, v; for (i = 1; i < 7; i += 2) { v = Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16); r += v.length < 2 ? "0" + v : v; } return r; }
function backwards(s) { return s.split(/\s+/).reverse().join(" "); }
function shiftPts(s, dx, dy) { var p = points(s), i, r = []; for (i = 0; i < p.length; i++) r.push((p[i].x + dx).toFixed(1) + "," + (p[i].y + dy).toFixed(1) + (p[i].c ? "*" : "")); return r.join(" "); }

// o: at [middle x, height of the pupils], gap (distance of the pupils), mouthAt [x, y] (normal: .88 of gap under the eyes), skin, dark (shade of the skin), line, iris, irisDark, irisLight, brow, lip, lipLow,
//    only: list of expressions (all if missing), rest: "calm", wide, tall, tilt, lash (weight), wing (0 for most men), browWeight, mouthSize, lips: false, blush, parent
function expressions(o) {
    var x = o.at[0], y = o.at[1], g = o.gap / 2, s = o.gap / 81.2, mx = o.mouthAt ? o.mouthAt[0] : x, my = o.mouthAt ? o.mouthAt[1] : y + o.gap * 0.885, par = o.parent || "Head", ink = o.line || "#120B0A", rest = o.rest || "calm", need = { eyes: {}, brows: {}, mouth: {}, marks: {}, water: {} }, n, k, list = {}, E;
    var ir = o.iris || "#B06A1C", ird = o.irisDark || "#5B3210", irl = o.irisLight || "#E09C38", sk = o.skin, dk = o.dark, bl = o.blush || "#EE7F6B", ms = o.mouthSize || 1, wing = o.wing === undefined ? 1 : o.wing, lw = o.lash || 1, KIND = ["eyes", "brows", "mouth", "marks"];
    // lips grow out of the colour of the skin: the upper one darker and redder, the lower one light and pink
    var lipA = o.lip || mix(sk, "#C05040", 0.42), lipA2 = mix(lipA, "#A8433A", 0.22), lipB = o.lipLower || mix(sk, "#E87868", 0.36), lipC = mix(lipB, "#FFF4EA", 0.6);
    for (n in EXPR) if (EXPR.hasOwnProperty(n)) { if (o.only) { var yes = false; for (k = 0; k < o.only.length; k++) if (o.only[k] == n) yes = true; if (!yes && n != rest) continue; } E = EXPR[n]; list[n] = {}; for (k = 0; k < 4; k++) { list[n][KIND[k]] = E[k] || "none"; if (E[k]) need[KIND[k]][E[k]] = true; } list[n].water = /^(sweat|tears|streams|worn)$/.test(E[3]) ? E[3] : "none"; if (list[n].water != "none") need.water[E[3]] = true; }
    FACE = { expressions: list, rest: rest };
    function which(v, side) { var a = v.split("/"); return a.length > 1 && side == "right" ? a[1] : a[0]; }
    // draws for both eyes; "both" mirrors the right one. fn(container, side)
    function pair(c, name, fn, sy) { both(function (side) { group(c, name + " " + side, function (e) { under([s, 0, 0, s, x - g, y], function () { place({ turn: o.tilt || 0 }, function () { fn(e, side); }); }); }); }, x); }
    function eye(c, name, side) {
        var d = EYES[name], L = side == "left" ? 1 : -1, i, P; if (!d) throw new Error('there is no eye state "' + name + '"');
        under([o.wide || 1, 0, 0, o.tall || 1, 0, 0], function () {
            if (d.band) { pen(c, "Lash", d.band, ink, d.w * lw, "long"); for (i = 0; i < d.ticks.length; i++) if (i === 0 || wing > 0.4) pen(c, "Small lash", d.ticks[i], ink, 2.6, "end"); pen(c, "Crease", d.crease, o.crease || "#7A4F3E", 1.8, "both"); return; }
            var O = [d.i[0] - 4.4, d.i[1] - 0.4], open = d.top + " " + O[0] + "," + O[1] + " " + backwards(d.bot), t0 = points(d.top)[0], b0 = points(d.bot)[0], w = [d.o[0] + (1 - wing) * 5, d.o[1] + (1 - wing) * 1.5], q = d.iris, pr = d.p || 3.5;
            part(c, "Eyeball", open, { fill: "#FFFFFF", inside: function (m) {
                shape(m, "Shade of the lid", d.top + " " + O[0] + "," + O[1] + " " + backwards(shiftPts(d.top, 0, 3.4)), o.whiteDark || "#CFCBD0");
                oval(m, "Ring", q[0], q[1], q[2], q[3], ink); oval(m, "Iris", q[0], q[1], q[2] - 2.2, q[3] - 2.2, ir);
                shape(m, "Light part", (q[0] - q[2] + 2.6) + "," + (q[1] + 1) + " " + q[0] + "," + (q[1] + 2.6) + " " + (q[0] + q[2] - 2.6) + "," + (q[1] + 1) + " " + (q[0] + q[2] * 0.52) + "," + (q[1] + q[3] * 0.62) + " " + q[0] + "," + (q[1] + q[3] - 2.4) + " " + (q[0] - q[2] * 0.52) + "," + (q[1] + q[3] * 0.62), irl);
                shape(m, "Dark part", (q[0] - q[2] + 1.9) + "," + (q[1] - 0.6) + " " + (q[0] - q[2] * 0.6) + "," + (q[1] - q[3] * 0.66) + " " + q[0] + "," + (q[1] - q[3] + 1.8) + " " + (q[0] + q[2] * 0.6) + "," + (q[1] - q[3] * 0.66) + " " + (q[0] + q[2] - 1.9) + "," + (q[1] - 0.6) + " " + q[0] + "," + (q[1] - q[3] * 0.26), ird);
                oval(m, "Pupil", q[0], q[1] + 0.3, pr, pr * 1.06, "#16100F");
                if (d.wet) { for (var fl = 0; fl < 9; fl++) { var fa = (20 + fl * 17.5) * Math.PI / 180; pen(m, "Fleck " + (fl + 1), (q[0] + Math.cos(fa) * 5.4) + "," + (q[1] + Math.sin(fa) * 5.4) + " " + (q[0] + Math.cos(fa) * (7.2 + fl % 2 * 0.6)) + "," + (q[1] + Math.sin(fa) * (7.2 + fl % 2 * 0.6)), "#FFD98A", 0.9, "both"); } }
                if (d.hl !== 0) { var h = d.hl || 1.35; oval(m, "Light", q[0] - L * q[2] * 0.48, q[1] - q[3] * 0.34, h, h * 1.06, "#FFFFFF"); if (d.wet) { oval(m, "Light 2", q[0] + L * q[2] * 0.5, q[1] + q[3] * 0.42, 3.1, 2.1, "#FFFFFF"); oval(m, "Light 3", q[0] + L * 0.6, q[1] - 1.6, 1.3, 1.3, "#FFFFFF"); oval(m, "Light 4", q[0] - L * q[2] * 0.5, q[1] + q[3] * 0.36, 1.3, 1.4, "#FFF0C8"); shape(m, "Water", "-18,14* " + shiftPts(d.bot, 0, -3) + " 18,14*", "#8F8788", { opacity: 22 });  } }
            } });
            shape(c, "Upper lash", w[0] + "," + w[1] + "* " + d.up + " " + (d.i[0] - 3.4) + "," + (d.i[1] - 5.4) + " " + d.i[0] + "," + d.i[1] + "* " + (O[0] + 0.4) + "," + (O[1] - 2.8) + " " + backwards(d.top) + " " + (t0.x + (b0.x - t0.x) * 0.45).toFixed(1) + "," + (t0.y + (b0.y - t0.y) * 0.62).toFixed(1) + " " + b0.x + "," + b0.y + "* " + (w[0] + 6.6) + "," + (w[1] + 5.4), ink);
            pen(c, "Lower lid", d.bot.split(/\s+/).slice(0, 4).join(" "), ink, 2.1 * lw, "both");
            if (wing > 0.4) { var u0 = points(d.up)[0]; pen(c, "Small lash 1", (u0.x - 3.4) + "," + (u0.y - 1.4) + " " + (u0.x - 0.6) + "," + (u0.y + 0.4) + " " + (u0.x + 3) + "," + (u0.y + 1), ink, 2.4, "end"); P = points(d.bot); for (i = 0; i < 3; i++) { t0 = [P[0].x + (P[1].x - P[0].x) * i / 2, P[0].y + (P[1].y - P[0].y) * i / 2]; pen(c, "Lower lash " + (i + 1), (t0[0] - 2.2 + i * 0.5) + "," + (t0[1] + 2.4) + " " + (t0[0] - 0.8) + "," + (t0[1] + 1) + " " + (t0[0] + 0.8) + "," + (t0[1] - 0.2), ink, 1.4, "end"); } }
            P = points(d.up); if (o.creases !== false) pen(c, "Crease", (P[1].x + 2.6) + "," + (P[1].y - 2.8) + " " + (P[2].x + 2) + "," + (P[2].y - 3.9) + " " + (P[3].x + 3) + "," + (P[3].y - 3.6) + " " + (d.i[0] + 0.4) + "," + (d.i[1] - 9.4), o.crease || "#5A3428", 1.9, "both");
        });
    }
    function mouth(c, name) {
        var d = MOUTHS[name], out, i, k, a, up = lipA, lo = o.lipLow || dk, W = ink, lips = o.lips !== false; if (!d) throw new Error('there is no mouth "' + name + '"');
        function H(v) { return d.half ? halfShape(v) : v; }
        function lipShade(h) { if (!lips) return; if (d.arch) { shape(c, "Under the lip", "-8," + (h + 2) + " -5," + (h - 0.4) + " 0," + (h - 1.2) + " 5," + (h - 0.4) + " 8," + (h + 2) + " 6," + (h + 3) + " 0," + (h + 2.2) + " -6," + (h + 3), lo); pen(c, "Fold under the lip", "-6.6," + (h + 0.4) + " 0," + (h - 1.4) + " 6.6," + (h + 0.4), o.lipLine || "#6E3A30", 1.3, "both"); return; }
            var q = (d.lipWide || 7.8) / 7.8; under([q, 0, 0, q, 0, h * (1 - q)], function () { shape(c, "Under the lip", "-7.8," + h + "* -4," + (h - 0.3) + " 4," + (h - 0.3) + " 7.8," + h + "* 5.4," + (h + 2.8) + " 0," + (h + 4.2) + " -5.4," + (h + 2.8), lo); shape(c, "Fold under the lip", "-7.8," + h + "* -4," + (h - 0.3) + " 4," + (h - 0.3) + " 7.8," + h + "* 0," + (h + (d.pout ? 2.4 : 1.7)), o.lipLine || "#6E3A30"); }); }
        if (d.line) {
            if (lips && d.line.length > 1) { // the upper lip follows the line of the mouth
                a = points(d.line[0]).concat(points(d.line[1]).reverse()); var U = [], D = []; for (i = 0; i < a.length; i++) { k = i === 0 || i == a.length - 1; U.push((a[i].x * (k ? 0.86 : 1)).toFixed(1) + "," + (a[i].y - (k ? 0.4 : 1.9)).toFixed(1) + (k ? "*" : "")); if (!k) D.unshift(a[i].x + "," + a[i].y); } shape(c, "Upper lip", U.concat(D).join(" "), lipA, { opacity: 80 }); oval(c, "Lower lip", 0, a[Math.floor(a.length / 2)].y + 2.6, 9.6, 2.5, lipB, { opacity: 46 }); }
            for (i = 0; i < d.line.length; i++) mouthLine(c, d.line[i] + (lips ? "" : " 0," + points(d.line[i]).pop().y), W); // without lips the line is not open in the middle
        }
        if (d.more) for (i = 0; i < d.more.length; i++) pen(c, "Corner", d.more[i], W, 2, "both");
        if (d.half || d.full) {
            out = H(d.half || d.full); var own = d.half && !d.pout && !d.grit && d.half.indexOf("*") < 0; // round mouths: the outline is a brush line, thin below
            if (d.pout) { // lips pushed forward: two lips, light on the lower one, a small crease at each corner
                shape(c, "Lower lip", H(d.pout[1]), lips ? lipB : mix(sk, lipB, 0.5)); shape(c, "Upper lip", H(d.pout[0]), lips ? lipA : mix(sk, lipA, 0.5)); shape(c, "Shade of the upper lip", H("0,-5 3.4,-5.2 6.6,-3.2 9.4,0.8* 5,0.4 0,-1"), lipA2, { opacity: 70 });
                if (lips) { place({ around: [-4.6, 8], turn: 24 }, function () { oval(c, "Light 1", -4.6, 8, 2, 1.15, lipC); }); place({ around: [4.8, 7.8], turn: -24 }, function () { oval(c, "Light 2", 4.8, 7.8, 1.6, 1, lipC); }); oval(c, "Light 3", -0.6, 9, 1, 0.8, lipC, { opacity: 80 }); }
                pen(c, "Corner left", "-13.4,2.4 -11,1.7 -8,1", o.lipLine || "#7A4632", 1.3, "end"); pen(c, "Corner right", "13.4,2.4 11,1.7 8,1", o.lipLine || "#7A4632", 1.3, "end");
            } else if (lips) {
                var bx = bounds2(out); // the lower lip glows under the mouth, the upper lip is a darker rim above it
                under([0.9, 0, 0, 0.9, bx[0] * 0.1, (bx[1] + bx[3]) / 2 * 0.1], function () { for (i = 0; i < 3; i++) shape(c, "Lower lip " + (i + 1), shiftPts(out, 0, 6.4 - i * 1.4), lipB, { opacity: 46 }); });
                under([0.9, 0, 0, 1, bx[0] * 0.1, 0], function () { shape(c, "Upper lip", shiftPts(out, 0, -2.6), lipA); }); /* narrower than the mouth, or it sticks out at the corners */ oval(c, "Light on the lip", bx[0] - 1, bx[3] + 2.6, 3.2, 1, lipC, { opacity: 85 }); }
            part(c, "Open mouth", out, { fill: o.inside || "#4A1D20", line: own ? undefined : W, width: d.pout ? 1.5 : 1.7, inside: function (m) {
                if (d.grit) { var z = d.grit, r = points(out), k, lx = 1e9, rx = -1e9; for (k = 0; k < r.length; k++) { lx = Math.min(lx, r[k].x); rx = Math.max(rx, r[k].x); }
                    var T1 = []; for (k = 0; k < r.length; k++) T1.push((r[k].x * (Math.abs(r[k].x) > (rx - lx) * 0.3 ? 0.845 : 0.97)).toFixed(1) + "," + r[k].y + (r[k].c ? "*" : "")); shape(m, "Teeth", T1.join(" "), "#FBFAF8");
                    shape(m, "Shade left", (lx * 0.86) + ",-12* " + (lx * 0.72) + ",-12* " + (lx * 0.76) + ",0 " + (lx * 0.7) + ",12* " + (lx * 0.86) + ",12*", "#C9C5C8"); shape(m, "Shade right", (rx * 0.86) + ",-12* " + (rx * 0.72) + ",-12* " + (rx * 0.76) + ",0 " + (rx * 0.7) + ",12* " + (rx * 0.86) + ",12*", "#C9C5C8");
                    pen(m, "Bite left", (lx * 0.9) + ",0.4 " + (lx * 0.76) + ",1.8 " + (lx * 0.66) + ",0 " + (lx * 0.52) + ",1.3 " + (lx * 0.36) + ",1", W, 1.7 * z, "start"); pen(m, "Bite right", (rx * 0.9) + ",0.4 " + (rx * 0.76) + ",1.8 " + (rx * 0.66) + ",0 " + (rx * 0.52) + ",1.3 " + (rx * 0.36) + ",1", W, 1.7 * z, "start"); return; }
                if (d.tongue) { shape(m, "Tongue", H(d.tongue), o.tongueDark || "#A24A4B"); shape(m, "Light on the tongue", shiftPts(H(d.tongue), 0, 3.6), o.tongue || "#CC6A63"); }
                // teeth touch the edge of the mouth: only one fine line, on the side of the tongue
                if (d.low) { part(m, "Lower teeth", H(d.low), { fill: "#FBFAF8", inside: function (t) { var e = points(d.low), z; for (z = 0; !e[z].c; z++) { } z = e[z + 1]; both(function (side) { for (var y0 = 0; y0 < 2; y0++) shape(t, "Shade " + (y0 + 1), "-32," + (z.y - 4) + "* -12," + (z.y - 4) + "* -12," + (z.y + 3 - y0 * 2.6) + " -22," + (z.y + 4.6 - y0 * 2.6) + " -32," + (z.y + 2.4 - y0 * 2.6), y0 ? "#A9A2A8" : "#CFCACD"); if (d.back) { pen(t, "Gap 1", "-27,7.6 -22,8.4 -17.6,7.8", "#5A4448", 0.8, "both"); pen(t, "Gap 2", "-25,11.6 -21,12.6 -17,11.2", "#5A4448", 0.8, "both"); } }, 0); } }); pen(m, "Edge of the lower teeth", edge(d.low), W, 1.25, "long"); }
                if (d.corners) both(function (side) { under([-1, 0, 0, 1, 0, 0], function () { shape(m, "Lower teeth " + side, d.corners, "#FBFAF8"); shape(m, "Shade", "20,2.6 22.4,0.2* 28,-0.6 28,2.6 24,3", "#C3BDC1"); pen(m, "Edge of the lower teeth", "9,5.8 19,3.4 22.4,0.4", W, 1.1, "start"); }); }, 0);
                if (d.teeth) { shape(m, "Teeth", H(d.teeth), "#FBFAF8"); pen(m, "Edge of the teeth", edge(d.teeth), W, 1.3, "both"); }
            } });
            if (own) { var h2 = points(d.half), w2 = [], v2 = [], gp = d.low ? 2.6 : 0.2; for (i = h2.length - 2; i > 0; i--) { w2.push(h2[i].x + "," + h2[i].y); v2.unshift(-h2[i].x + "," + h2[i].y); } i = h2[h2.length - 1].y; pen(c, "Outline", gp + "," + i + " " + w2.join(" ") + " 0," + h2[0].y + " " + v2.join(" ") + " " + -gp + "," + i, W, 2, "long"); }
        }
        if (d.fold) pen(c, "Fold of the cheek", d.fold, dk, 2.2, "both");
        if (d.chin) { pen(c, "Chin 1", "-3.4,6.4 -4.4,9 -6,11.4", o.lipLine || "#6E3A30", 1.2, "both"); pen(c, "Chin 2", "3,6.4 4.6,9.4 6.6,12.6", o.lipLine || "#6E3A30", 1.2, "both"); }
        lipShade(d.lip);
    }
    // the free edge of teeth: upper teeth = after the last corner, lower teeth = after the second corner, both halves
    function edge(q) { var p = points(q), i, k = 0, A = [], B = []; for (i = 0; i < p.length; i++) if (p[i].c) k = i; for (i = k; i < p.length; i++) { A.push(p[i].x + "," + p[i].y); if (i < p.length - 1) B.unshift(-p[i].x + "," + p[i].y); } return A.concat(B).join(" "); }
    function bounds2(q) { var p = points(q), i, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (i = 0; i < p.length; i++) { x0 = Math.min(x0, p[i].x); x1 = Math.max(x1, p[i].x); y0 = Math.min(y0, p[i].y); y1 = Math.max(y1, p[i].y); } return [(x0 + x1) / 2, y0, x1, y1]; }
    function mouthLine(c, pts, col) { // thick and round at the corner of the mouth, thinner towards the middle
        var p = points(pts), i, n = p.length, A = [], Z = [], a, b, tx, ty, l, h; for (i = 0; i < n; i++) { a = p[Math.max(0, i - 1)]; b = p[Math.min(n - 1, i + 1)]; tx = b.x - a.x; ty = b.y - a.y; l = Math.sqrt(tx * tx + ty * ty) || 1; h = (1.12 - 0.72 * i / (n - 1)) * (o.lineWeight || 1); A.push((p[i].x - ty / l * h).toFixed(2) + "," + (p[i].y + tx / l * h).toFixed(2) + (i === 0 || i == n - 1 ? "*" : "")); Z.unshift((p[i].x + ty / l * h).toFixed(2) + "," + (p[i].y - tx / l * h).toFixed(2) + (i === 0 || i == n - 1 ? "*" : "")); if (i === 0) var cap = (p[0].x - tx / l * h * 0.9).toFixed(2) + "," + (p[0].y - ty / l * h * 0.9).toFixed(2); }
        shape(c, "Line", cap + " " + A.join(" ") + " " + Z.join(" "), col);
    }
    // water has no colour of its own: the skin shows through. A light veil, a dark cap on the side of the light, a warm glow on the other side,
    // a white edge that is thick and thin, hard white lights, a shadow on the skin. Measured on large pictures; light from the outer side of the face
    var veil = o.veil || "#F7EFEC", tint = mix(dk, "#7A3B2E", 0.4), shad = mix(dk, "#8A4A3A", 0.22), glow = "#FFF3D9", W1 = "#FFFFFF";
    function liquid(c, name, pts, dx, dy) { shape(c, name + ", soft shadow", shiftPts(pts, dx * 1.35, dy * 1.35), shad, { opacity: 16 }); shape(c, name + ", shadow", shiftPts(pts, dx, dy), shad, { opacity: 30 }); shape(c, name, pts, veil, { opacity: 40 }); }
    // a drop is 6 wide and 11 high, 0,0 = middle of its round part; tail = length of the wet track above it
    function drop(c, X, Y, z, tail) { under([X > 0 ? -z : z, 0, 0, z, X, Y], function () {
        var B = "0,-8.4 -0.8,-7 -1.2,-5.4 -2,-3.4 -2.8,-1.6 -3.05,0 -2.7,1.9 -1.5,3.1 0,3.4 1.5,3.1 2.7,1.9 3.05,0 2.8,-1.6 2,-3.4 1.2,-5.4 0.8,-7", t = tail || 0, i;
        shape(c, "Soft shadow", "1.6,-3.6 3,-1.6 3.9,0.6 3.5,3 1.9,4.6 0,5 -1.8,4.2 -2.6,2.4 0,1", shad, { opacity: 34 }); shape(c, "Shadow", "1.6,-3.4 2.9,-1.4 3.6,0.6 3.2,2.7 1.8,4.1 0.2,4.4 -1.4,3.7 -2.2,2.2 0,1", shad, { opacity: 66 });
        if (t) { pen(c, "Wet track", "-0.1," + (-6 - t) + " 0.3," + (-6 - t * 0.6) + " -0.2," + (-6 - t * 0.25) + " 0,-6", veil, 1.9, "end", 42); pen(c, "Light of the track", "-0.8," + (-6 - t * 0.95) + " -0.5," + (-6 - t * 0.6) + " -1," + (-6 - t * 0.25) + " -1,-5.6", W1, 0.6, "end", 90); pen(c, "Shade of the track", "0.9," + (-6 - t * 0.7) + " 1.2," + (-6 - t * 0.35) + " 1.1,-5.6", shad, 0.6, "end", 80); }
        shape(c, "Drop", B, tint, { opacity: 20 });
        for (i = 0; i < 5; i++) oval(c, "Clear " + (i + 1), 0.35 + i * 0.1, 0.5 + i * 0.1, 2.35 - i * 0.28, 2.5 - i * 0.3, mix(sk, "#FFFFFF", 0.3), { opacity: 24 });
        shape(c, "Dark cap 1", "0,-5.6 -1.2,-4 -2,-2 -2.4,0.4 -1.9,1.8 -1.6,0 -0.9,-1.8 0.2,-3 1.7,-3.2 1.1,-4.6", tint, { opacity: 26 }); shape(c, "Dark cap 2", "0.1,-5 -0.9,-3.8 -1.5,-2.2 -0.6,-3 0.4,-3.5 1.3,-3.6 0.9,-4.4", tint, { opacity: 30 });
        for (i = 0; i < 5; i++) oval(c, "Glow " + (i + 1), 1.05 + i * 0.07, 1.6 + i * 0.05, 1.75 - i * 0.28, 1.45 - i * 0.24, glow, { opacity: 30 }); oval(c, "Glow on the skin", 1.9, 3.3, 1.1, 0.7, glow, { opacity: 55 });
        pen(c, "Edge, light side", "-0.7,-7.6 -1.2,-5.4 -2,-3.4 -2.8,-1.6 -3.05,0 -2.7,1.9 -1.5,3.1 0,3.4 1.5,3.1 2.4,2.3", W1, 0.62, "long"); pen(c, "Edge, far side", "0.8,-7 1.2,-5.4 2,-3.4 2.8,-1.6 3.05,0 2.8,1.6", W1, 0.42, "both"); pen(c, "Thin dark line", "-1.6,-5.2 -2.4,-3.3 -3.25,-1.4 -3.45,0.2 -3,2.2 -1.7,3.5 0,3.8", tint, 0.3, "both", 75);
        shape(c, "Light", "-0.45,-5.4 -0.75,-3.6 -0.85,-2 -1.15,-0.7 -1.7,-0.4 -2.15,-1 -1.95,-2.2 -1.25,-3.8", W1); oval(c, "Small light", -1.85, 0.7, 0.3, 0.42, W1); place({ around: [1.35, 1.75], turn: -35 }, function () { oval(c, "Light below", 1.35, 1.75, 0.8, 0.42, W1); });
    }); }
    function bead(c, X, Y, z) { under([X > 0 ? -z : z, 0, 0, z, X, Y], function () { shape(c, "Bead shadow", "-2.6,0.6 -1.6,3 0.6,4 3,2.8 3.6,0 2.4,-2 0,0", shad, { opacity: 80 }); shape(c, "Bead", "-0.4,-4 1.6,-2.2 2.5,0.4 1.6,2.6 -0.2,3 -2.2,2.2 -2.6,0 -1.8,-2.4", mix(sk, tint, 0.22)); oval(c, "Clear", 0.4, 0.9, 1.8, 1.7, mix(sk, "#FFFFFF", 0.45)); place({ around: [-1, -1], turn: 20 }, function () { oval(c, "Light", -1, -1, 0.62, 1.3, W1); }); oval(c, "Light below", 1, 1.7, 0.55, 0.45, W1); }); }
    // a wet shine on the skin
    function shine(c, X, Y, w, h, a) { place({ around: [X, Y], turn: a || 0 }, function () { oval(c, "Shine", X, Y, w, h, "#FFF4E6", { opacity: 72 }); }); }
    // a shape that fades out: many thin layers that shrink towards x, y
    function fade(c, name, pts, X, Y, n, kx, ky, col, op) { for (var i = 0; i < n; i++) (function (a, b) { under([a, 0, 0, b, X * (1 - a), Y * (1 - b)], function () { shape(c, name + " " + (i + 1), pts, col, { opacity: op }); }); })(1 - kx * i / n, 1 - ky * i / n); }
    // in the units of one eye, for both eyes
    function atEye(fn) { both(function (side) { under([1, 0, 0, 1, -40.6, 0], function () { fn(side); }); }, 0); }
    // a soft red across the face: several thin layers, no hard edge
    function soft(c, X, Y, rx, ry, n, op) { for (var i = 0; i < n; i++) oval(c, "Blush " + (i + 1), X, Y, rx - i * rx * 0.3 / n, ry - i * ry * 0.82 / n, bl, { opacity: op }); }
    var red = mix(sk, bl, 0.55), red2 = mix(dk, "#D2584A", 0.45);
    // marks: 0,0 = between the pupils
    var MARKS = {
        glow: function (c) { both(function (side) { for (var i = 0; i < 9; i++) oval(c, "Cheek " + (i + 1), -42, 26, 24 - i * 2.4, 14 - i * 1.4, bl, { opacity: 4 }); }, 0); },
        blush: function (c) { soft(c, 0, 26, 76, 24, 11, 5.4); both(function (side) { for (var i = 0; i < 12; i++) pen(c, "Stroke " + (i + 1), (-62 + i * 5) + "," + (35 - (i % 3) * 2) + " " + (-57.4 + i * 5) + ",26 " + (-53 + i * 5) + "," + (17 + (i % 2) * 3), o.blushLine || "#DE7568", 0.9, "both"); }, 0); },
        focus: function (c) { pen(c, "Frown", "-9,-1 -7,3 -6.4,9", dk, 2.4, "both"); pen(c, "Frown 2", "10,-9 7.4,-6 8,-1", dk, 2.2, "both"); },
        rage: function (c) { both(function (side) { pen(c, "Nose fold 1", "-15,1 -9,3 -6,8 -6.4,13", o.crease || "#5A3428", 2, "both"); pen(c, "Nose fold 2", "-13,8 -9,10 -8,14", dk, 2, "both"); pen(c, "Forehead", "-10,-38 -8,-31 -5,-25", o.crease || "#5A3428", 1.5, "both"); pen(c, "Under the eye 1", "-36,13 -28,12.4 -20,9", o.crease || "#5A3428", 1.6, "both"); pen(c, "Under the eye 2", "-36,17 -28,16 -21,13", dk, 1.7, "both"); pen(c, "Under the eye 3", "-60,8 -54,12.6 -47,14.6", dk, 1.7, "both"); }, 0); shape(c, "Shade between the brows", "-14,-10* 0,-6 14,-10* 12,2 5,6 0,3 -5,6 -12,2", dk, { opacity: 60 }); },
        pinch: function (c) { both(function (side) { pen(c, "Nose fold", "-14,3 -9,5 -7,10", o.crease || "#5A3428", 1.7, "both"); pen(c, "Under the eye 1", "-36,11.6 -27,11 -19,8.4", dk, 2, "both"); pen(c, "Under the eye 2", "-33,15 -26,14 -20,11.6", dk, 1.7, "both"); pen(c, "Forehead", "-8,-34 -7,-28 -4.6,-23", o.crease || "#5A3428", 1.3, "both"); }, 0); },
        sweat: function (c) { both(function (side) { pen(c, "Under the eye", "-36,17 -28,16.6 -21,13.6", dk, 1.8, "both"); pen(c, "Under the eye 2", "-33,20 -27,19.4 -22,17", dk, 1.4, "both"); }, 0); },
        dread: function (c) { for (var j = 0; j < 9; j++) under([1, 0, 0, 1, 0, -0.55 * j], function () { shape(c, "Shadow over the face " + (j + 1), "-74,-74* 74,-74* 74,10* 52,19 30,17 12,6 0,2 -12,6 -30,17 -52,19 -74,10*", o.dread || "#6A4650", { opacity: 7.6 }); }); for (var i = 0; i < 13; i++) pen(c, "Shadow line " + (i + 1), (-48 + i * 8) + ",-62 " + (-48 + i * 8) + ",-44 " + (-48 + i * 8) + "," + (-30 + (i % 3) * 7), "#4A2F3A", 1.3, "start"); both(function (side) { pen(c, "Under the eye", "-37,17 -29,16.6 -21,12.6", "#4A2F3A", 1.5, "both"); }, 0); },
        tears: function (c) { MARKS.glow(c); atEye(function () { pen(c, "Red 1", "-10,20 -3,18.4 5,15.8", red, 0.7, "both"); pen(c, "Red 2", "-7,23.4 0,21.6 7,19", red, 0.7, "both"); }); },
        streams: function (c) { both(function (side) { for (var i = 0; i < 20; i++) oval(c, "Cheek " + (i + 1), -41, 26, 34 - i * 1.5, 25 - i * 1.15, bl, { opacity: 3.6 }); for (i = 0; i < 9; i++) pen(c, "Stroke " + (i + 1), (-60 + i * 4.6) + "," + (33 + (i % 3) * 2) + " " + (-56 + i * 4.6) + ",26 " + (-51.4 + i * 4.6) + "," + (18 - (i % 2) * 2), red2, 0.5, "both"); }, 0); for (var j = 0; j < 14; j++) oval(c, "Nose " + (j + 1), 0, 45, 21 - j * 1.35, 17 - j * 1.1, bl, { opacity: 4 }); for (j = 0; j < 5; j++) pen(c, "Stroke on the nose " + (j + 1), (-8.6 + j * 3.6) + ",40 " + (-5 + j * 3.6) + ",34.6", red2, 0.5, "both"); },
        worn: function (c) { for (var i = 0; i < 9; i++) shape(c, "Shadow of the forehead " + (i + 1), "-74,-74* 74,-74* 74," + (-8 - i * 4) + "* 40," + (-14 - i * 4) + " 0," + (-11 - i * 4) + " -40," + (-14 - i * 4) + " -74," + (-8 - i * 4) + "*", "#6A5A66", { opacity: 4 });
            atEye(function () { fade(c, "Dark ring", "-24,1 -16,4 -4,5 8,4 20,1 22,8 15,17 5,21.4 -5,21.4 -16,17.4 -23,9", 0, 5, 14, 0.3, 0.72, o.ring || "#7A4450", 5); var L = ["19.4,7.6 13,10.4 5,11.8", "18.4,10 12.4,13 6,14.2", "16,12.8 11,15.4 5.4,16.6", "-21,4.6 -17,8.8 -10,11.6", "-22,7.4 -17.4,11.8 -11,14"], k; for (k = 0; k < L.length; k++) pen(c, "Fine line " + (k + 1), L[k], o.crease || "#5A3428", 1.05, "both"); }); }
    };
    // water lies over the eyes: 0,0 = between the pupils
    var WATER = {
        sweat: function (c) { // two paths of water run together
            liquid(c, "Wet track", "64.6,9* 61.6,17 57.4,23.6 53.8,26.4 51,23.4 47,14* 48.8,22.6 51.2,29 51.7,35 50.7,41 49.3,47 51.1,47.4 52.7,41.6 53.8,35 54.4,29.6 58.4,25 62.2,18.6", -0.5, 0.35); pen(c, "Edge 1", "64,11 61.6,17 57.4,23.6 53.8,26.4 51,23.4 47.8,16", W1, 0.5, "both", 90); pen(c, "Edge 2", "63.6,14 58.4,25 54.4,29.6 53.8,35 52.7,41.6 51.2,47", W1, 0.8, "both"); pen(c, "Edge 3", "49,23 51.2,29 51.7,35 50.7,41 49.4,46.6", W1, 0.45, "both", 85);
            drop(c, 50, 55, 1.2, 0); drop(c, -54.5, 40, 1.15, 13); drop(c, 11, -27, 0.62, 5); bead(c, 4, -13, 0.5); bead(c, -30, 47, 0.62); bead(c, 30, 40, 0.5); bead(c, -45, 21, 0.42); shine(c, 40, 21, 4.4, 1.6, -8); shine(c, -38, 23, 3.6, 1.4, 8); shine(c, 0, 36, 1.4, 3.6); },
        worn: function (c) { drop(c, 53, 45, 1.25, 12); drop(c, -52, 34, 0.9, 7); drop(c, 11, -28, 0.6, 5); bead(c, 31, 52, 0.56); bead(c, -31, 45, 0.5); shine(c, 0, 36, 1.4, 3.6); shine(c, 38, 26, 3.6, 1.3, -8); },
        tears: function (c) {
            both(function (side) { under([1, 0, 0, 1, -40.6, 0], function () {
                function L(v) { var p = points(v), i, q = [], k = side == "right" ? 1.5 : 1.18, w = 0; for (i = 0; i < p.length; i++) q.push((w = Math.min(1, Math.max(0, (p[i].y - 17) / 5)), -14.8 + (p[i].x + 14.8) * (1 + 0.32 * w)).toFixed(1) + "," + (p[i].y > 14 ? 14 + (p[i].y - 14) * k : p[i].y).toFixed(1)); return q.join(" "); } // the tear of one side is further down
                var low = side == "right" ? 6.6 : 2.4, A = "-18.6,6 -17,4.7 -14,4.3 -11.5,5 -9,6.8 -5.5,8 -2,7.6 2,8.2 5,8 8,7 11,6.4 14,7 14.9,8.4 14,9.9 11.5,10.5 8,10.2 4,10.8 0,12 -4,12.2 -7.5,12.2 -10,13.6 -11.9,16.2 -12.8,19.5 -12.9,22 -12.6,25 -13.3,27.4 -14.8,28.2 -16.5,27.1 -17,25 -16.7,22.4 -15.7,19.6 -15.2,17 -15.5,13.6 -16.2,11.2 -18.2,9.2 -19,7.6";
                shape(c, "Soft shadow", shiftPts(L("-10,13.4 -7,12 0,12 8,10.4 12,10.4 8,11.4 1,13.4 -6,13.8 -9,15.4 -10.8,18.6 -11.4,22 -11,26 -12.4,29.6 -14.8,30.6 -16.8,28.6 -15,26 -13,20"), 0, 0), shad, { opacity: 62 });
                shape(c, "Water", L(A), veil, { opacity: 32 });
                shape(c, "Shade of the water", "-17.4,6.6 -14,5.4 -11,6.2 -8.4,8 -5.4,9 -2,8.6 2,9.2 5,9 8.6,8 12,7.6 9,9 3,10 -4,10.4 -10,9.6 -14.6,8.4", "#7D7274", { opacity: 30 });
                shape(c, "Shade in the tear", L("-15,12 -12,13.6 -13,17 -13.8,21 -13.4,24 -14,22.4 -15,22.6 -15.8,24.6 -15.4,21 -14.6,17.4 -14.8,14.4"), tint, { opacity: 30 });
                for (var i = 0; i < 5; i++) oval(c, "Glow " + (i + 1), -14.5, 26.2 + low, 2 - i * 0.3, 1.8 - i * 0.28, "#FFFAF0", { opacity: 30 }); oval(c, "Glow on the skin", -13.9, 29 + low, 1.3, 0.8, glow, { opacity: 55 });
                pen(c, "Edge above", "14.9,8.4 14,7 11,6.4 8,7 5,8 2,8.2 -2,7.6 -5.5,8 -9,6.8 -11.5,5 -14,4.3 -17,4.7 -18.7,6.2 -18.9,8 -17.6,9.8", W1, 0.95, "long"); pen(c, "Edge below", L("14.9,8.4 14,9.9 11.5,10.5 8,10.2 4,10.8 0,12 -4,12.2 -7.5,12.2 -10,13.6 -11.9,16.2 -12.8,19.5 -12.9,22"), W1, 0.85, "long"); pen(c, "Edge of the tear", L("-17.6,9.8 -15.8,11.6 -15.4,14 -15.2,17 -15.7,19.6 -16.7,22.4 -17,25 -16.5,27.1 -14.8,28.2 -13.3,27.4 -12.6,25 -12.9,22"), W1, 0.8, "long");
                place({ around: [-14.2, 6.2], turn: 18 }, function () { oval(c, "Light 1", -14.2, 6.2, 2.2, 1.35, W1); }); oval(c, "Light 2", -10.6, 7.9, 0.75, 0.5, W1); oval(c, "Light 3", -5, 9, 1.8, 0.45, W1); place({ around: [11.8, 8], turn: 12 }, function () { oval(c, "Light 4", 11.8, 8, 1.7, 0.75, W1); }); oval(c, "Light 5", -17, 8, 0.45, 0.55, W1);
                pen(c, "Light in the track", L("-14.4,13.6 -14.2,16 -14.5,19"), W1, 1.05, "both"); place({ around: [-16.2, 23.4 + low], turn: 8 }, function () { oval(c, "Light in the tear", -16.2, 23.4 + low, 0.8, 2, W1); }); oval(c, "Light below", -14, 27 + low, 0.95, 0.65, W1);
            }); }, 0); shine(c, -62, 16, 2, 0.8); shine(c, 62, 16, 2, 0.8); },
        streams: function (c) { atEye(function () { // water at the lashes, the long stream and the short tear are one body
            var OUT = "-17.4,14 -17.8,20 -18.6,28 -18.6,36 -17.2,43 -15.8,50 -14.2,57 -11.2,64 -7.2,72 -2.8,79.4 0.6,85 1.8,89.4 3.6,93 6.2,93.4 7.4,91 6.6,87.4", IN = "4,83 0.4,76.6 -3.8,69 -7.4,62 -10.2,55 -12.6,47 -14.6,39 -15,30 -14.4,22 -13,17 -10.8,13 -9.4,10 -7.2,7.8 -4,6.8";
            var A = "-19.8,7 -18.4,4.4 -15,2.8 -11,3 -7,2.2 -3,0.8 0,0.6 4,1.8 8,2.4 13,2.6 16.6,3.8 18.4,6 17.8,8 16.2,10.4 15.6,14 15.5,19 16,24 16.3,28 15.4,31.4 13.4,32.6 11.6,31.4 11,28.4 11.8,24.6 13,20.6 13.4,15 13.2,10.4 12,7.4 9.6,5.4 6,4.4 1,4.4 -2,5.4 ";
            shape(c, "Shadow of the stream", shiftPts("-12,12 -13.4,18 -13.6,26 -13.6,38 -11.6,47 -9.2,55 -6.4,62 -2.8,69 1.4,76.6 5,83 5,85 -1,78 -8,66 -13,52 -15.6,40 -16,24 -14,14", 0.5, 0.4), shad, { opacity: 62 }); shape(c, "Shadow of the short tear", "12.8,22 11,26 9.9,29 10.6,32.6 13.2,34.6 16,33 16.8,30 13.4,30", shad, { opacity: 62 }); shape(c, "Shadow under the lid", "12.4,8.6 9,6.4 4,5.6 -1,6 -5,8 -8,9.4 -5,6.6 0,4.6 8,4.8", shad, { opacity: 60 });
            shape(c, "Water", A + backwards(IN) + " " + backwards(OUT) + " -17.6,10.4", veil, { opacity: 36 });
            shape(c, "Shade in the stream", "-15.8,9 -12,8.6 -13.4,13 -15.2,18 -16,26 -16,38 -14.4,47 -12,55 -8.8,62.6 -5,70 -0.6,77 3,83.6 5,88 3.6,86 0.6,82 -4,74.6 -8.2,67 -12,58 -14.8,49 -16.8,40 -17.2,28 -16.6,18 -16,13", tint, { opacity: 24 });
            for (var i = 0; i < 4; i++) { oval(c, "Glow of the short tear " + (i + 1), 13.4, 30, 1.7 - i * 0.3, 1.5 - i * 0.28, "#FFFAF0", { opacity: 32 }); oval(c, "Glow at the chin " + (i + 1), 4.9, 90.6, 1.7 - i * 0.3, 1.8 - i * 0.3, "#FFFAF0", { opacity: 26 }); }
            pen(c, "Edge above", "18.4,6 16.6,3.8 13,2.6 8,2.4 4,1.8 0,0.6 -3,0.8 -7,2.2 -11,3 -15,2.8 -18.4,4.4 -19.8,7 -17.9,9.8 -17.4,14", W1, 1.05, "long"); pen(c, "Outer edge", "-17.4,14 -17.8,20 -18.6,28 -18.6,36 -17.2,43 -15.8,50 -14.2,57 -11.2,64 -7.2,72 -2.8,79.4 0.6,85 1.8,89.4 3.6,93 6.2,93.4 7.4,91", W1, 1, "long"); pen(c, "Inner edge", "6.6,87.4 " + IN + " -2,5.4 1,4.4 6,4.4 9.6,5.4", W1, 0.85, "long");
            pen(c, "Edge of the short tear", "18.4,6 17.8,8 16.2,10.4 15.6,14 15.5,19 16,24 16.3,28 15.4,31.4 13.4,32.6 11.6,31.4 11,28.4 11.8,24.6 13,20.6 13.4,15 13.2,10.4 12,7.4 9.6,5.4", W1, 0.8, "long");
            place({ around: [-16, 6], turn: -24 }, function () { oval(c, "Light 1", -16, 6, 2.1, 1.2, W1); }); pen(c, "Light 2", "-16,10 -15.7,13 -15.9,16", W1, 1.3, "both"); pen(c, "Light 3", "-16.4,20 -16.8,24 -17,28", W1, 1.2, "both"); pen(c, "Light 4", "-17,39 -16,44 -14.8,49", W1, 1.5, "both"); pen(c, "Light 5", "-10,63.6 -7,69 -3.8,74.6", W1, 1.3, "both"); place({ around: [3.6, 89.4], turn: -16 }, function () { oval(c, "Light 6", 3.6, 89.4, 0.8, 1.8, W1); }); oval(c, "Light 7", 15.4, 6.4, 1.2, 0.9, W1); oval(c, "Light 8", 14.9, 27.4, 0.6, 1.6, W1); oval(c, "Light 9", 13.2, 30.6, 0.8, 0.6, W1); oval(c, "Light 10", -9, 4.6, 1.6, 0.6, W1);
            // the wet lashes shine
            place({ around: [-6, -0.6], turn: -10 }, function () { oval(c, "Light on the lash 1", -6, -0.6, 2.2, 0.7, W1); }); oval(c, "Light on the lash 2", 1.4, -0.9, 1.5, 0.45, W1); oval(c, "Light on the lash 3", 4.6, -0.4, 0.6, 0.4, W1);
        }); shine(c, 0, 45, 1.2, 2.6); shine(c, -61, 20, 1.6, 0.9); shine(c, 61, 20, 1.6, 0.9); }
    };
    function add(set, list2, fn) { var name, r = EXPR[rest], at = { eyes: 0, brows: 1, mouth: 2, marks: 3, water: 3 }[set]; for (name in list2) if (list2.hasOwnProperty(name)) (function (q) { piece(set.charAt(0).toUpperCase() + set.substr(1) + " " + q.replace("/", " and "), { joint: o.neck || [x, y + o.gap * 1.36], parent: par, set: set, is: q, rest: r[at] == q }, function (c) { fn(c, q); }); })(name); }
    add("marks", need.marks, function (c, q) { under([s, 0, 0, s, x, y], function () { MARKS[q](c); }); });
    add("eyes", need.eyes, function (c, q) { pair(c, "Eye", function (e, side) { eye(e, which(q, side), side); }); });
    add("brows", need.brows, function (c, q) { pair(c, "Brow", function (e, side) { var b = BROWS[which(q, side)]; if (!b) throw new Error('there is no brow "' + q + '"'); if (o.socket !== false) { var p = points(b[0]), z = p[p.length - 1], q3 = p[p.length - 3], q2 = p[p.length - 2]; if (z.y > -29) shape(e, "Shade under the brow", q3.x + "," + (q3.y + 1) + "* " + q2.x + "," + (q2.y + 1) + " " + (z.x + 1) + "," + (z.y + 0.6) + "* " + (z.x + 2.4) + "," + (z.y + 7) + " " + 22 + "," + Math.max(z.y + 13, -5) + " " + 17.4 + "," + Math.max(z.y + 9, -10) + " " + ((q3.x + 15) / 2) + "," + Math.max((q3.y + z.y) / 2 + 6, -15), dk, { opacity: 62 }); }
        pen(e, "Brow", b[0], o.brow || ink, b[1] * (o.browWeight || 1), "both"); }); });
    add("mouth", need.mouth, function (c, q) { under([s * ms, 0, 0, s * ms, mx, my], function () { mouth(c, q); }); });
    add("water", need.water, function (c, q) { under([s, 0, 0, s, x, y], function () { WATER[q](c); }); });
}
