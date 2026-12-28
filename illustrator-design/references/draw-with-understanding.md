# Drawing with understanding

For every drawing after a picture: understand it first, then draw. A trace copies what the pixels show: colour stops before a thin tip, shades become blobs, two lines that touch become a black lump. A draughtsman knows what the thing **is**, and draws that.

## 1. Study: name the forms before any point
Look at large close-ups with a grid (`node $AI grid`), 200 to 500 units wide, and answer in words, as remarks at the top of the script:
- **What is it made of?** Skull ball, face wedge, ear between eye line and nose; coat front, lapel, collar, skirt, cuff; thigh, knee, trouser hem, boot shaft, foot, sole.
- **What lies on what?** The order from back to front is the order of the functions. Every part goes on under its neighbour.
- **Where does it start, where does it end?** Hair starts at the crown or the tie and ends in one point. A fold starts where cloth is held (armpit, elbow, belt, knot, knee) and runs out in the open cloth.
- **Where is the light?** One side. Then every shade has a reason: turned away, below an edge, or thrown by something (fringe on forehead, scarf on coat, belt on skirt).
Whatever you cannot name is noise of the picture: leave it out.

## 2. Draw: one function per thing
- **Clothes and body:** `part()` with an outline of few points: a corner (`*`) where cloth breaks, smooth points between. Shades and folds go into `inside:` and reach over the edge, the mask cuts them, so colour always meets the line. Trim and lining are parts inside the part. **A shade goes into the `inside:` of the smallest part it lies on.** Drawn after that part it covers its line, and the border between two colours has a hole.
- **A shade is a shape with a direction:** long, pointed where it runs out, corners at the fold. No round ends, no rectangle, no islands.
- **Folds:** `pen()`, thick where the cloth is held, thin where it ends.
- **Face from the side:** one outline from forehead to jaw with a corner at the upper lip, at the mouth and nowhere else. Eye: white wedge, iris as a narrow upright lens cut by the lid, thick upper lashes that point back, a short lower line. Shade below nose, upper lip, lower lip, jaw.
- **Hands:** finger by finger behind the palm, then the palm, then the thumb. Under a cuff the inside of the cuff comes first, then the hand, then the cuff.
- **Large head on a small figure:** draw it in the units of the large picture and place it with `under([scale,0,0,scale,x,y])`; the line gets scaled too, so choose `line = wanted / scale`. Two calls: neck below the scarf, head above it.

## 3. Hair: `strand()`
`strand(c, name, "x,y,w x,y,w ... x,y,0", {...})`: the middle line from root to tip with the width at each place, three to seven places. Colour, shade, shine and ink follow the form, and the colour reaches the point.
| Setting | |
|---|---|
| `fill, shadeFill, shineFill, line, ink` | colours and line width. With `strands(c, list, look)` once for all |
| `shade: ["left", 0.4, 0.3, 1]` | side seen from root to tip, how much of the width, from where to where |
| `shine: [[0.1, 0.25, 5, -0.8, 0.7]]` | band from, to (0 root, 1 tip), number of points, from side to side (-1 to 1). All bands of one head on one arc |
| `from: [0.5, 0.3]` | where the ink starts on the left and right side: only where the strand leaves its neighbour |
| `start: 1` | full ink at the root: for a strand that comes out of a tie or from below something. Otherwise it grows from nothing |
- First the skull hair as one `part` without a line, with its own crown and back line. Then the strands, the ones behind first. Roots lie **inside** the skull hair, or their corners stick out.
- All roots point to the crown. Neighbours differ in width, length and bend; one gap shows the forehead. Four to eight strands for a fringe, one wide and two or three thin ones beside the face.
- The shade on the face is the same list again, moved about a tenth of the head's width away from the light: `strands(m, FRINGE, null, skinShade)` inside the face.
- Ponytail: five or six strands that all start **under the tie**, rise, turn over and separate only in the lower half. Tips point in different directions.
- In a tight curl the width must stay smaller than the bend, or the inner edge gets a kink.
- Hair that is pulled back: the lines meet in the tie; light wedges between them, dark towards the neck.

## 4. The next pose: change only what differs
Do not draw everything again for each pose. One function per thing makes that possible: a new pose calls the same functions and replaces only the ones whose form changes.
- **One pose at a time.** Draw it, show it, wait for the yes, then the next. Eight poses at once meant eight wrong ones.
- **Keep:** head, scarf, trunk, hands with cuffs, boots. They move as a whole: a few units up or down, a hand or boot turned with `place({turn})`. **New:** sleeves, trouser legs, coat skirt, loose ends, because cloth changes its form. Never a turned shoulder or knee. Sleeves and trouser legs for any pose come from the limb pen, the coat and loose ends are bent: `limbs.md`.
- **Follow the picture the user calls correct, also in what lies in front.** Accepted for a walk seen from the side: near leg in front and lying on top, far leg behind; near arm back, far arm in front of the body. The four accepted steps: knee lifted, heel on the ground, weight sinks, legs pass; head lowest at the third, highest when the legs pass. A second half with the limbs swapped was made up without a picture and sent back five times ("weird", "horrible"): for such a pose ask for a picture first.
- **When the user points at the same place twice, you have not understood it.** Do not repair your own version again: take the version they call right, or show the pose with **R and L written on hands and feet** and ask about that.
- **Left is not right.** From the side the near hand shows its back, the far hand its palm, both thumbs point to the front.
- **Near and far limb differ in tone:** near one lighter, far one darker, also the boots.
- A small sheet is good enough for the **posture** (where are feet, knees, hands, hem), the details come from the finished drawing.
- **Measure the limbs:** hip to knee and knee to ankle as long in every pose (within 10 %; a small sheet had a lifted thigh 19 % too short). Move the knee along the thigh, hip and foot stay.
- Look at all poses side by side: same ground line, same size of the head. Movement is not part of this skill.

## 5. Look, large
Close-ups of tips, both hands, collar, every place where parts meet. Usual faults: corner of a root at the crown, white pinhole between tie and hair or thumb and finger, a line that ends in a step, a shade that looks like a sticker. First in the preview (seconds), then in Illustrator.
Ask at the end: could someone see which program made this? If a shape has no reason, take it out.
