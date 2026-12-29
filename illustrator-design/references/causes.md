# Causes: why a body and its clothes look the way they do

Nobody can learn every pose. A pose is only the result of a few causes, and they are the same in every pose: bones that keep their length, joints that bend one way, cloth that bends but does not stretch, weight, air, light, and the place of our eye. **Work the pose out, then draw it.** Never look for "the rule for waving".

## 1. Five questions before the first point
Answer them in words at the top of the drawing. Each one has a tool that works it out.
1. **Where are the bones?** Which joint is higher, which one nearer to us.
2. **What lies in front of what?** Trunk, arms, legs, and inside each arm: forearm or upper arm.
3. **Where is the cloth held, where is too much of it, where too little, where is it free?**
4. **Where do weight and air pull everything loose?**
5. **Where is our eye, where is the light?**

`node $AI think <folder> pose.json` answers 1, 2 and 5 in words (also what is drawn first and what last) and shows the pose on a dressed doll (`check/think.png`):
```
{ "name": "points the way", "look": 38, "lean": 10, "hands": { "R": "knee", "L": [225, 775, 130] }, "grip": { "L": "point" }, "feet": { "R": "front", "L": "kneel" }, "wind": [-1.7, 0] }
{ "name": "sword, ready", "look": 25, "hold": { "a": [10, 600, 120], "b": [0, 680, 200], "R": 0.85, "L": 0.12, "to": 6 }, "feet": { "L": "front", "R": "back" } }
```
`look` = where the chest points in degrees (0 to us, 45 half to the right of the picture, -45 half to the left, 180 away), `lean` = trunk forward, `tilt` = trunk to the right of the picture (minus = left), `twist` = shoulders against the hips, `hips` = their height, `elbow` "low" | "out" | "up", `roll` = turn of the forearm, `wrist` = hand bent back, `head` { turn, nod (+ = down), tilt }, `toe` = degrees the toes point down, `wind` [-1.5, 0] = blows to the left of the picture, [1.5, 0] to the right; 1 is a breeze, 3 a storm; whoever stands in it leans against it (`tilt`, `lean`). `build` { "broad": 1.28, "legs": 0.9, "head": 1.08 } = a heavy old man, { 0.92, 0.74, 1.42 } a child, all 1 = a slim adult. Hands: side, hip, belt, chest, chin, mouth, wave, up, out, forward, cross, back, head, ear, knee (of the same side, needs a lean of 10), or `[to the outside, height, to the front]` with 1000 = her height, for the left hand just like for the right one (minus = across the body); an arm reaches 240 from its shoulder [92, 772, 0]. `grip`: open, flat, relaxed, rest (lies on something), fist, point, two, grip, pinch, thumb up. `hold` = a thing in one or both hands: its handle runs from a to b, R and L say where along it each hand is (0 = a, 1 = b), the thumbs point to b, `to` = how far the thing goes on. Feet: stand, apart, front, back, lift, kneel, sit, or `[to the outside, height of the ankle, to the front]`, 55 = flat on the ground. A list of poses gives a sheet. **A `LOOK` line means the pose cannot be**: hand out of reach, elbow folded too far, she falls over. R and L are always **her** right and left.

## 2. Bodies
- **A bone never changes its length, only its picture gets shorter** when it points at us. Shorter also means: more overlap, rounder rings, the near end a little larger.
- **The hand decides, the elbow follows.** Put the hand where it has something to do; the elbow hangs as low as the bones allow, a little out and back. It is lifted only by work or by a feeling. An upper arm lifted sideways for no reason makes the whole arm look flipped, however good the hand is.
- **A bent elbow is a rounded corner** where two straight sides meet. A round ball reads as a stuffed sock. Between crook and cuff a piece of forearm must be seen.
- **Joints bend one way.** The elbow is never in front of the line from shoulder to hand, the knee never behind the line from hip to foot. A hand behind the body pushes the elbow back and up.
- **A hand above the ear takes the shoulder with it.**
- **Which side of the hand?** It follows from the forearm. Relaxed: thumb towards the shoulder side of the forearm, a hanging hand turned a third further inwards. So a waving hand shows its palm, thumb to the head; a hanging one from the front its back, thumb to the body; the front hand of a runner its palm or thumb side; a hand on the hip its back; a stop sign needs a wrist that is bent back.
- **A hand is a board with four chains and a thumb.** Fingers bend only towards the palm, all three joints together (fist 82, 99, 58 degrees; relaxed 20, 27, 13, a little more with every finger towards the small one); spread fingers fan out from the wrist. Far fingers first, then the palm, then the near ones. Folds only on the inside of a bent joint, nails only where the back of a fingertip looks at us.
- **A held thing runs across the palm and the thumb points along it.** The hand turns to the thing, the forearm turns the hand, the elbow follows. Draw what lies behind it, then the thing, then the fingers in front. **Two hands on one handle:** one shows its back, the other its fingertips. Of the second the palm lies behind the handle, the fingers come round from below and lay their tips with nails on the front, the thumb comes over the top onto the first tip; dark handle shows between palm and tips. Order: end of the far cuff, far palm, handle, far fingers, far thumb, near sleeve, near cuff with the near hand in it, guard. No light between the two hands: the far wrist runs up behind the near cuff. One large hand drawing serves every pose: lay it on with one turn and one size, taken from two directions (along the handle, from wrist to fingers). If that needs a mirror, it is the other hand. Two hands side by side: compare their finger widths, the far one is never larger.
- **A foot is a wedge on a flat sole.** It stands flat when it can; a high ankle lifts the heel; a straight front leg lands on its heel; in the air it hangs relaxed; kneeling it lies on its toes. It never goes through the ground.
- **A head is a ball with a jaw.** The middle line of the face and the line of the eyes lie on the ball and turn with it: the far eye gets narrow and touches the edge, the nose breaks the outline from about 50 degrees. The neck goes up behind the jaw, not under the chin.
- **Weight:** the middle of the trunk stands above the feet, or she falls, walks, runs. On one leg: that hip goes out and up, the shoulders tilt the other way, the foot moves in under the head, the free foot out. One smooth map over the finished body does this (hip shift 3 % of the height, belt 5 degrees, shoulders 3), never part by part; head and scarf stay out of it.
- **Moving:** arm against leg on each side, shoulders against hips, trunk leans into the way, front heel or back toes on the ground, the crotch above the middle between the feet.
- **Seen from the side** the chest still turns a little to us (15 to 20 degrees) while the head stays in profile: both sides of the coat show, and the figure does not look flat.
- **Feelings move the whole body:** sadness lets everything hang and fall forward, joy opens and rises, fear pulls in, confidence takes space, effort lifts the shoulders.
- **A head that bows is the same head seen from above:** one smooth map over the finished drawing (crown 1.2, below the eyes .97, eye line 13 to 15 degrees), chin back to the chest. The hair does not bow, it hangs.
- **Someone says "flipped" or "wrong":** go from the trunk outwards, joint by joint. The fault is usually one joint before the place they point at.

## 3. Cloth is held, too much, too little or free
| | where | how it looks |
|---|---|---|
| **held** | shoulder, armpit, elbow tip, knee, belt, knot, a hand | folds start here, thick, and thin out towards the next held place |
| **too much** | inside of a bent joint, on top of a raised shoulder, above everything tight (boot, cuff, belt) | it piles up: small rolls that make steps in the outline, lens-shaped dark pockets |
| **too little** | outside of a bent joint, under a raised arm, over a pushing knee | smooth and round, no folds, wider than the rest: elbow a third, knee a fifth |
| **free** | below the belt, hems, ends | pipes that hang or fly |

**What a sleeve does when the arm folds** (measured on many arms, holds for all):
- The tube keeps its width (half of it about .17 of the upper arm) and gets a tenth narrower at the cuff.
- One step in the outline between 26 and 42 % of the upper arm, on the side away from the body, as soon as the arm leaves the body by 20 degrees. From it a fold runs towards the armpit, from the armpit another one into the sleeve.
- Bend up to 15 degrees: a small step inside the elbow. Up to 70: a roll fills the crease, a dark lens runs from the crease two thirds of the way to the elbow tip, a short one beside it into the upper arm. Around 90: the crease closes to a sharp V. From 105: the forearm lies in front (or behind) and its inner edge runs on **into** the bend until beside the elbow; two lenses start on that line.
- An arm in front of the chest hides the armpit: its inner line starts on the chest, in front of the shoulder.
- Arm above the shoulder: two steps on top of the shoulder, two long folds from the armpit to it, the underside smooth.
- Forearm at us: short, round, look into the cuff, hand large.
- **A trouser leg** does the same at the knee, wide at the thigh, with two small steps behind the knee; a lifted thigh sends folds from the crotch to the hip.
- **A fold that reaches the edge makes a step there.** An outline without steps is a pipe. Folds never cross. Thick cloth: few large folds, thin cloth: many small ones.
- **A fold is a lens with two sharp ends** that starts at a crook, a seam or the armpit; its line runs along the lower edge only. Round patches in the middle of the cloth look like stains.
- **The seam of the armhole** runs from the top of the shoulder in front of the arm to the armpit. Without it arm and chest melt into one blob. It is a thin line that fades out: a raised arm takes the whole shoulder outline with it and its underside runs out into the armpit folds. Closed all round with a thick line the arm looks stuck on. Behind an arm that crosses the belly the back of the trunk shows, and the end of the belt is the outline of the waist.

- **Hand check, before anybody sees the picture.** Every hand enlarged to 700 pixels, one after the other: 1. four fingers and a thumb, or a reason why one is hidden; 2. every finger is full and soft: long first piece, one gentle bend, a second small one, a tip that runs out, both edges seen; never thinner between the joints than at them, no marks on every joint (thin and knobbly = zombie); 3. widths fall from the first to the little finger, both hands match; 4. nails where the back of a fingertip shows; 5. every line meets the hand, no colour outside a line; 6. wrist free in the cuff. One no = redraw that finger, never only make it smaller. Order: palm, wrist and thumb as one soft form, far fingers behind it, near fingers in front, nails and two or three palm creases last.

## 4. Rings tell where a limb points
Cuff, trim, stripe, belt, collar, hem, boot top: every edge round a limb is a flat ellipse, never a straight line.
- **The limb comes towards us:** we look into its end. Dark inside and back edge, then the hand, then the front edge, which curves back to the elbow.
- **It goes away from us:** closed, the edge curves towards the hand and covers the wrist.
- Our eye is at the height of the face: rings below it curve down, rings above it curve up.
- **A hand stands free in its cuff.** The wrist is the narrowest place, about .55 of the fist, and it must be seen, with the dark inside of the cuff beside it. A hand that leaves the cuff at its full width looks melted into the sleeve. The cuff is at most 1.6 to 1.8 wrists wide.
- **A cuff hangs.** The wrist lies against its upper side, the gap is below. A dark inner sleeve between cuff and skin (a third of the wrist wide) makes the end of any arm look finished, then the cuff may be 1.9 wrists wide.
- **The hand continues the forearm.** More than 20 degrees between them needs a reason (leaning on it, a grip, a wave).
- **Sizes against the head** (skull to chin = 1, measure every time): open hand .70 to .75 long, fist .33 to .36 wide and .40 high, wrist .19 to .21, end of the sleeve .30.

## 5. Wrapped cloth
Scarf, belt, sash, bandage, collar, wrap dress, kimono.
- **It goes round.** Both ends of every edge disappear **behind** the body or under the next turn. An edge that stops in the open looks laid on, not wrapped.
- High at the back, low in front; each lower turn is wider and hangs deeper. The inside is one dark band behind the neck, from one side to the other.
- Order: inside, neck, lower turn, upper turn, then jaw, face and near hair in front. Between hair and scarf only a narrow, shaded strip of neck.
- Folds run along the pull. They start at the sides, where the cloth goes behind, and end before the middle. A band of shade lies under each turn.
- It leans with what it goes round and sinks towards the front of the body, not towards the middle of the picture.
- **Tight (belt):** no sag. The cloth above puffs over it, below it folds spread from the knot.
- **One side over the other (coat, wrap dress):** the upper edge runs in one line from the shoulder to the tie on the other side, folds follow it, the lower side disappears under it. Whatever the opening shows (shirt, lining, trousers) must reach that far.
- **Cloth over a tip (skirt over a knee, cape over a shoulder):** tight and light on the tip, two or three folds run from it to the next held place; between two tips it sags in a U.
- A loose end comes out from **under** the last turn. A coat comes out from under the belt, trousers fall over the boot: what falls over something is drawn after it.
- **The body turns further:** collar, lapels and buttons move together towards the turned side, the outline of the trunk stays almost where it was.

## 6. Loose things
Hair, scarf ends, belt ends, coat, skirt: they leave the held place in the direction of the pull and bend over to where **weight and air** push them. A runner makes his own wind against his way.
- One direction for all, each with its own rhythm. Long and light things follow more: hair 1.4, scarf 1.2, belt end .9, coat .5.
- The side facing the wind lies close to the body, the other side flies.
- A coat hangs from the belt in three parts: the back behind the legs (we see its inside), the far front half over the far leg, the near half over the near leg. On a raised thigh it lies along the thigh and falls beside it. From behind the order turns round.
- Two loose ends never fly alike: other length, other start, other curve.
- A hem is a row of pipes: the ones towards us hang lower, the hollows between them are dark, open at the hem and pointed at the top. No two alike.
- Where an edge turns over, the other side shows: lining, inside colour. The front side ends at the outer edge, where the fold line meets it. A trim changes to the other side with it, and there both of its edges need a line.

## 7. Light
One light. The side turned away gets one band of shade that ends in a point at the armpit, at the crease and at the cuff, and runs on round the outside of the elbow. Every upper edge throws a thin dark shape on what lies below. Near limbs lighter, far limbs a tone darker. Hips and trunk are shaded as one form that ends at the creases, not in patches.

## 8. Drawing with it
**Colour and line of a form come from one list of points.** Two lists drift apart: colour spills over the line or stops before it. What goes behind something else runs on behind it, colour and line.
**Start with `node $AI new <folder> --kind=figure`**: a whole figure in a pose, about 50 lines, every part from the laws. Change the pose first (`draw --preview` takes a second), then the clothes, the face, the hair.
```
var P = FORM.pose({ look: 0, hands: { R: "wave", L: "hip" } }, { x: 1000, ground: 1900, height: 1700 }), k = P.k;   // k = one thousandth of her height
clothOrder(P, { leg: function (s) { clothLeg(c, "Leg " + s, P.leg[s], LEGS); clothBoot(c, "Boot " + s, P.leg[s], BOOT); }, hips: function () { clothHips(c, "Hips", P, LEGS); }, trunk: function () { clothTrunk(c, "Trunk", P, COAT); }, arm: function (s) { clothArm(c, "Arm " + s, P.arm[s], SLEEVE); }, head: function () { clothHead(c, "Head", P, SKIN); } });
```
| draws | what | settings besides fill, shade, line, width |
|---|---|---|
| `clothOrder(P, D)` | calls your functions from far to near: behind, arm(s), coatBack, coat(s), leg(s), hips, trunk, belt, neck, head, thing, fingers(s) | what is missing in D is left out |
| `clothArm`, `clothLeg` | sleeve and cuff with the hand in it, trouser leg | w (half width, .21 and .27 of k x 100), cuff { len, trim }, hand: SKIN; tuck, into (height of the boot) |
| `clothHand(c, name, P.arm.R, o)` | a hand alone | grip, len, nail, part "behind" or "front" of a held thing |
| `clothBoot(c, name, P.leg.R, o)` | shoe or boot | up (40 shoe, 130 boot), wide, sole |
| `clothTrunk`, `clothHips`, `clothBelt` | the body between | loose, from, to; at, high |
| `clothCoat(c, name, P, "R", o)` | "R", "L", "front" (closed) or "back" of a coat or skirt | len in thousandths of her height (230 thigh, 330 knee, 470 ankle), open in degrees (8), flare, light, trim, inside |
| `clothWrap(c, name, p, d, r, o, neck)` | scarf, bandage, sash | turns, high, sag, front, open: false (nothing inside to see) |
| `clothEnd(c, name, p, d, len, widths, o)` | scarf end, ribbon, lock of hair | widths [[0, 12], [1, 0]], **wind: P.wind**, light, cut |
| `clothPanel(c, name, a, b, o)` | any hanging cloth between two points | len, da, db (directions at the held edge, let the wind bend them), **wind**, pipes, trim, trimOn |
| `clothNeck`, `clothHead`, `clothSolid(c, name, points, o)` | bare neck and head; any solid form with its shade | push |

- **Places on the body** that turn with it: `P.skin("chest", 0)` = middle of her chest, `P.skin("belt", 90)` = her left side (neck, shoulders, chest, ribs, waist, belt, hips or a height), `P.side("belt", -1)` = left edge in the picture, `P.head.at(24, 0.47)` = her left eye (degrees from the middle of the face; 0 chin, 1 skull), `P.head.cap(0.6, 8)` = outline of the hair mass, `P.hold.at(t)` = places on the held thing, also beyond its handle. `.seen` says whether the place looks at us.
- **The bare forms are a base, not a face.** Eyes, brows, mouth, hair and everything that makes this person are yours: `anime-look.md`, `character.md`. A finished hand (`handArt`, if it is there) goes to `P.arm.L.hand.at`, its size and side must follow `P.arm.L.hand`.
- Joints of your own instead of a pose: `clothArm(c, name, [[x, y], [x, y], [x, y]], {...SLEEVE, top: [x, y], pit: [x, y], body: [1, 0]})`. `top` = shoulder line near the neck, `pit` = armpit, `body` = direction to the trunk.
- `FORM.sleeve`, `leg`, `cuff`, `wrap`, `loose`, `ribbon`, `panel`, `hand`, `boot` give only the points: for another pen, or to change one thing.
- **Movement:** every picture is drawn new. Move the numbers of the pose, never finished outlines; the laws have no jumps.
- **Points** are [x, y]; `FORM.add(p, d, s)` = p + d times s, `FORM.mix(p, q, 0.5)` = the middle, `FORM.unit(d)`. Lists of points and texts like "10,20 30,40*" both work; a third number 1 makes a corner.
- **Place it:** `height` is the height of the standing figure. About .85 of the board, .75 with raised arms.
- **On the head:** chin 0, mouth .16, nose .30, ear .42 (at 95 degrees), eyes .47, brows .60, hair line .75; below 0 it goes on downwards (a beard). `P.head.on([[a, v, out, corner], ...])` gives a whole list; what would lie on the far side of the face ends at its outline (beard, hair line, mask, glasses). A cap = `clothSolid` with `P.head.cap(0.72, 6)`, its peak a flat ring in front.
- **Something that hangs from the hand** (lantern, bag): give `hold` a short level handle, 40 long, and draw the thing in `thing` from `P.hold.at(0.5)` straight down.
- **A closed coat or a skirt:** `clothCoat(..., "front", ...)` as first line of `trunk`, no `coat(s)`. Long and heavy: len 430, flare .3, light .35, trunk `loose` 1.25.
- What lies behind the whole figure (glow, wall) belongs in its own layer before it.
- Then look: `look <folder> "Arm L"` shows one part large, gap test, close-ups of both hands, elbow, armpit, knee, boot top.

## 9. Where knowing ends
Two bodies that touch, a body bent double, things that press into flesh, a hand that plays an instrument: look at a real picture first. If the user has a picture of the pose, it is the judge: give its joints to the tools and compare. A difference of more than a tenth of an arm means a cause was missed: find out which one, and correct it **here**, not as a rule for that pose.

## A grip belongs to one direction of the handle
- One drawing of hands on a handle holds only for about 15 degrees around its own direction. Turned further, the wrist breaks, the thumb sits wrong and the arms begin to cross. A new direction gets its own drawing of both hands.
- Order of work: handle and direction first, then both hands with wrists and cuffs, then the forearms from the cuffs back to the elbows, the shoulders last. Never the arm first and the hand glued to its end.
- Two hands on one handle in a calm pose: one arm on each side of the body, the forearms do not cross.
- Through a whole movement the same hand stays at the guard. Compare the first and the last key drawing before drawing anything between them.
- Clothes that an arm covers in one pose are seen in another: use a chest that is drawn complete, not one with holes behind the arm.
- A hand that looks "cut off" at the cuff is a wrist bent too far. Keep the bend between hand and forearm under about 10 degrees; if the arm does not reach, move the elbow, not the wrist. The dark inner sleeve belongs to the outline of the cuff, so nothing shows between cuff and hand.

## Main drawings that belong to one movement
- Draw them so that they can flow into each other: every part (leg, boot, coat half, sleeve, each finger) is one closed outline, and the same landmarks (waist, knee, hem corners, tips) exist in each main drawing, in the same order round the outline.
- Order: first and last picture, then the one in the middle, then the ones between. The distance between two pictures follows the speed: short steps at the start and at the end, long ones where the movement is fastest.
- A part is never exchanged from one picture to the next. Set both neighbouring main drawings to the joints of the moment, mix their outlines point by point, let folds and shade follow the mixed outline and come in slowly.
- What exists in only one of them (a strand, a turned lining) grows out of its neighbour or draws back behind it. It does not appear.
- Check by measuring: the longest way of every part per picture, and how much that way changes to the next picture. One value far above its neighbours is a jump.
- One cloth is one shape. The lining behind the legs is a single piece whose sides run along the edges of the coat halves, a little under them. Separate pieces that only touch in one drawing open a hole in the next.
- Look for holes in every picture: draw the figure alone on a plain colour and search for that colour closed in by the figure. Only openings with a reason (arm and body, a loop of the scarf) may stay.

## The shoulder is one piece of cloth, in every phase of a movement
- The upper line runs from the neck over the shoulder into the arm without a stop. Coat and sleeve have the same colour there; between them lies at most a thin seam that fades at both ends.
- A sleeve that is a closed outline of its own ends in a round cap and looks attached. Lay one piece of coat over the joint and let the outline of the sleeve run out under it. This piece ends at the scarf and at the collar.
- Under a raised arm the coat is pulled up: the side of the body runs into the underside of the arm in one curve. Without this line the arm stands on the body like a pipe.
- When outlines are mixed by a program, a seam can become a full outline again. Enlarge both shoulders with the arm down, half raised, raised and in the fastest part before showing the movement.
