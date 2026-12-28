# Characters

The user accepted a figure when the **face** was right, and an animation when the **joints** were closed. So: design first, face second, joints always.

## 1. Who is it? (before any point)
Write at the top of `drawing.jsx`: age, job or role, mood, one want. Then:
- **One main form** (round, square, triangle) that says the character, repeated in body, hair and shoes.
- **One own detail** that belongs only to this person (an untied lace, a patched elbow), and one colour that stands out.
- **Outline test:** filled with black, can you tell who it is? Hair, clothes and what they carry must break the outline.
- Never the example of the starter, never a figure from an earlier drawing.

## 2. Body: `skeleton({height, heads, shoulders, hips, arms, x, top})`
| heads | for |
|---|---|
| 3 to 3.5 | cute, small child, mascot |
| 4 to 5 | cartoon, child |
| 5.5 to 6 | anime, youth (an adult heroine: 5.9) |
| 7 to 7.5 | natural adult |
| 8 | hero |
`shoulders` 1.1 to 1.25 and `hips` .9 for a strong man, .95 and 1.1 for a woman, `shoulders` .85 for a child. It gives `shoulder, elbow, wrist, hip, knee, ankle, neck, waist` for the left side of the picture and `eyes, nose, mouth, chin, pupils` (heights, distance of the pupils). Clothes make the form: give a coat, a dress, an armour their own outline round these points.

**Stance:** standing from the front, arms 35 to 50 degrees away from the body, legs a little apart. Nothing may hide a joint. The nice pose comes later, from the joints.

**Pictures of the figure exist or the user can make them:** read `references/body-from-pictures.md` first, the result is far better than a body drawn by hand. A new pose is a new complete drawing, never the old one with turned limbs; what it looks like is worked out with `causes.md`.

## 3. Parts
`piece(name, {joint, parent}, function (L) {...})`, back to front. An animation finds parts by name, so keep these: `Body, Head, Neck, Upper arm L, Lower arm L, Hand ... L, Upper leg L, Lower leg L, Foot L`, the same with R. L = left **in the picture**. Everything on the head hangs on `Head`. Hair, bag, coat tail, scarf end, tail, ears: a piece each, because they swing. Coat or skirt: left half, right half, and the inside of the back behind the legs.

**Arms and legs: `limb(kind, side, {pts, root, middle, end, round, fill, line, width, inside})`.** Draw one whole sleeve as one outline: from the outer side of the shoulder down to the wrist and back up to the armpit. It is cut at the elbow by itself, and the black outline of both halves lies under the colour of both, so the joint stays closed at every angle. `round` = the round shoulder that belongs to the body. `tube(a, b, c, w0, w1, w2)` gives a plain outline to start from. Drawing order: legs, body, arms (they must be able to pass in front of the body), neck and head.

**Hands: `hand(side, {at, from, size, skin, dark, line})`** gives `relaxed, open, fist, point`. `size` = width of the wrist, about .19 of the head height. Too small looks weak: hand = chin to middle of the forehead. One piece per version (`set: "hand L", is: "fist"`). Three-finger cartoon hands or gloves: write your own four versions with the same set names.

**`parts.json`** is written with every `draw`: joints, parents, versions, order. Give it to whoever animates.

## 4. Face
Distances from the accepted face, in distances between the pupils (d): face width at the eyes 1.72 d; pupils to chin 1.36 d; pupils to nose .62 d; pupils to mouth .88 d; mouth .5 d wide; nose .24 d wide. Younger: eyes lower and bigger, nose and mouth closer together. Older: longer nose, smaller eyes, folds from nose to mouth.

**`expressions({at, gap, mouthAt, skin, dark, line, iris, irisDark, irisLight, brow, lip, lipLow, neck, rest, only})`** for every natural or anime face. It draws eyes, brows, mouth, marks and water as five sets, and 36 named expressions that combine them: calm, soft smile, happy, laughing, smirk, embarrassed; determined, cold glare, annoyed, furious, battle shout, pain; surprised, shocked, afraid, worried, confused, disgusted; sad, about to cry, crying, exhausted, sleepy, peaceful; says ah, ee, oh, oo, eh, m; eyes wide, half, closed, looks left, right, down. `parts.json` lists which versions belong to each.
- **Make it another person, not the measured one:** `tall` (1.1 to 1.3 younger), `wide`, `tilt` (minus = outer corner up), `lash` and `browWeight`, `wing: 0` for boys and men, `lips: false` for boys, men and cartoons, `mouthSize` .85 to 1.15, own iris colours, `lip` and `lipLower` only for make-up (otherwise they are mixed from the skin: upper lip darker and redder, lower lip light and pink, with spots of light). `socket: false` = no shade beside the nose.
- `only: ["calm", "happy", ...]` keeps the file small; all 36 are about 1,100 shapes. Keep "calm", "eyes closed", "eyes half" and the six "says" if it will talk.
- Brows in the colour of the hair or darker. Nothing may cover the inner ends of the brows: they carry most of the mood.

**Why a face works** (seen in all 36): no expression changes only the mouth.
| | inner end of the brow | upper lid | lower lid | iris | extra |
|---|---|---|---|---|---|
| joy | up, round | relaxed, or closed upwards | up | large, big light | cheeks red |
| anger | down onto the lid | cut off by the brow | tense, up | normal | folds at the nose, teeth |
| fear | up and together | wide open | low | **small** | sweat, teeth, shade from above |
| sadness | up, outer end down | heavy | normal | normal, wet = many lights | corners of the mouth down |
| disgust | down | half | up | normal | one side of the lip up, folds |
| tired | flat | half | dark rings | cut off by the lid | mouth a little open |
A strong expression uses the whole row, a weak one half of it. Two sides that differ (one brow, one corner of the mouth) = thinking, doubt, irony.

**Lips are two shapes, never one patch:** the upper lip is darker and redder than the skin with a dip in the middle, the lower lip lighter and pink with two or three spots of light, then a dark fold and a soft shade under it. The rounder the mouth (oo, kiss), the more lip is visible. Wide open: only a rim, narrower than the mouth.

**Water** (tears, sweat, wet eyes) has no colour of its own, never blue or grey: skin, lashes and outline show through. From below to above: a shadow on the skin beside and under it; a thin milky veil; a dark cap in a deeper skin colour at the top, on the side of the light; a warm glow at the bottom on the other side, a little of it falls on the skin; a white edge, thick and thin, open in places; hard white lights (one long and curved, one dot).
- One body: the water on the lid, the tear and the stream are one outline, wide where it collects, narrow on the way, round at the end. Over the black lash or the jaw it turns that black to grey.
- The two sides differ in length. Light and shadow are mirrored with the side of the face.
- Sweat never starts at the eyelid, there it reads as a tear: temple, forehead, cheek. Large drops with a wet track, small beads, a shine on nose and cheeks.
- Tools inside `expressions.jsx`: `drop`, `bead`, `liquid`, `shine`. Set `Water`, above the lashes.
**Teeth** touch the edge of the mouth. Only one fine line, on the side of the tongue; grey towards the corners. A black line all round makes them a plate. The outline of a wide mouth gets thinner below.
**Dark rings, blush, shadows on the face** fade out: many thin layers (`fade`), never one patch with an edge. A few fine strokes on top.

**A new expression:** combine existing versions first (`EXPR` in `scripts/expressions.jsx`). Something really new: get a picture of the same face with it, line it up, measure with `grid`.

**Simple cartoon faces:** `eyes({kind: "round" | "dot"})`, `brows()`, `mouth()` (calm, smile, sad, small, talk, wide, laugh, shout). Do not mix them with `expressions()`.
**`nose({at, size, kind})`**: `"soft"` = small shade with two nostrils (natural, anime), `"line"`, `"dot"` (cartoon). `size` = distance of the pupils. Draw it after the expressions.
**Same style everywhere:** dots as eyes need a dot as nose and no lips.

## 5. Hair
Back to front: tail or back hair, bun, (head), front hair. Detailed or anime figure: every lock is a `strand()` (`draw-with-understanding.md`, 3). Simple cartoon figure: front hair = one closed outline with `tips: true`: cap, then 4 to 7 pointed clumps of **different** width and length over the forehead, one gap that shows skin, locks beside the face. Every gap between clumps goes on a little upwards as a pen line (`"end"`). One shine band, one shade side, few strand lines. The shade of the hair on the forehead belongs to `Head`.

## 6. Test, then correct
1. `node $AI draw`, look at the board and at the face close-up.
2. `node $AI poses`: look at each shoulder, elbow, knee. A gap or a corner: the outline of that limb is too thin at the joint, or `round` is missing. An outline across the body: the limb must start and end at its root.
3. `node $AI faces` shows every expression; `--area=x0,y0,x1,y1` (eyes to chin) shows them large. Cover the mouth with your hand: can you still tell the mood from the eyes? And the other way round?
4. Own poses: `poses <folder> my.json`, a list like `[{"name":"Sits","turn":{"Upper leg L":60},"look":{"mouth":"smile","lids":"half","hand L":"open"}}]`. Turns are degrees, plus = clockwise.

## What this does not do
One view only, from the front. A character that turns round needs its side and back as drawings of their own (same colours, same heights of eyes, waist and knees). Say so before somebody plans a film with a turn.
