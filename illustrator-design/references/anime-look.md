# The anime look

Shares measured on accepted drawings, checked against public drawing lessons. Change them on purpose, never by accident.

## 1. Adult face, front
Head = top of the hair to the chin; lower face = eye line to the chin.
- Eye line .58 to .60 of the head. Nose bottom .50, mouth .66, lower lip shade .78 of the lower face. Ear from the eye line to the nose bottom.
- Eye with lashes .32 of the face width, about one eye between them. Iris round, .45 of the eye, its top under the lid.
- Older and calmer: longer head, narrower eyes, smaller iris. Younger: larger, lower eyes, short chin.
- Strict look: brows down inside, small pupil, little light. Slits, a hard jaw, grey skin and wild hair turn a woman into a boy.
- **Chin:** one curve from the cheek to the chin, never two straight lines that meet. A twentieth of the lower face above its lowest point the jaw is still .25 of the face width: at .16 it looks like a triangle, at .30 it is an egg. In open mouths the whole chin goes down, it does not get narrower. Nose: shade and two nostrils. Mouth: two strokes with a gap, thicker at the corners.

## 2. The same face, turned
Eyes, nose, mouth and chin keep their heights in every view: check this first when it looks like another person.
- **Three-quarter:** far eye .72 as wide as the near one, same height. Bridge and tip of the nose are two lines. The far half of the mouth is short.
- **Side:** eye = wedge, iris an upright ellipse 1 : 2 at its front. Forehead, lips and chin on one line leaning back a little, lips in two small steps.

- **Expressions turn by a map, not by a new drawing:** near half of the face .95 wide, far half .69 at the eyes and .46 at the chin, far eye 9 / 700 of the head lower, height below the eyes .90; the mouth has its own map (near half .86, far half .56). Cut eyes, brows and tears at the edge of the face. All 36 accepted faces worked this way from three-quarter.
- **Profile, the mouth is a notch in the outline**, never a coloured wedge glued onto the cheek (a common fault). Cut it out of the face, you look through it to the other side: near edge with the full outer line, behind it the inside of the far cheek (dark red, tongue), then the far edge as a thin line, then open air. Nothing dark may stand behind it.
  - Shout, fear, crying: round "C", as deep as from the lip to below the eye, a hint of the upper teeth, lower teeth only when shouting. Surprise: small, nearly round. Joy: wedge with a sharp corner raised above the lip line. Clenched: rounded box, the row of teeth set back a little with a line at its front, one parting line.
  - The jaw turns round its joint below the ear (4 to 17 degrees): down AND back, the upper lip stays.
- **Profile, the eye:** a tall triangle right behind the bridge of the nose, iris an upright ellipse at its front. Change the approved calm side eye (lids up and down, front end down for anger, smaller iris for fear); do not map a front eye. Closed: joy = arc up, rest = arc down with the lashes below, pain = pressed line with creases.
- **Profile, the other eye:** its lashes show beyond the bridge of the nose, but only as two tiny points, about .02 of the head height long (a tuft of .05 is far too much), lower when the eyes are closed. Keep hair away from that spot.

**Turnaround:** all views at one size on guide lines (top of the skull, eyes, chin, shoulder, belt, wrist, hem, boot top, sole). Same length of hair in every view. From the front you see the back of the hanging hand, from the side the back of the hand with the thumb lying against it, from behind the hand turned a little inwards: outer edge and little finger lit, palm side and thumb in shade, thumb hanging beside the body, small gap between thumb and fingers, little finger curled in front, ring and middle finger behind it stepping down to one tip. A flat open palm, a cone of fingers, a back of the hand with the thumb at the body (that is the other hand) and a hand without a thumb were all sent back.
**Build of that hand, far to near:** index, middle, ring finger, then palm + thumb + little finger as one form on top. Fingers stay in the shade of the palm; the tips that come out below get light again. Lit: outer edge of the palm running into the little finger, with a narrow brighter rim. Shade: ball of the thumb (one lighter oval on it), the hollow beside it darkest, a band under the cuff.
**Folds decide the age of a hand:** three stronger lines at most (heel of the palm, ball of the thumb, web of the thumb), everything else half as thick and lighter brown, one crease per joint. Thick folds make a young hand old. Lines between the fingers about .7 of the outline, nail lines .3.
**When a part comes back twice, ask for one picture of it** or look for it in the pictures of the user, measure it large and draw exactly those forms; do not invent a fifth version.
**Body from the side:** the outline of the chest is one flat soft curve of the shirt, highest point a third of the way from the scarf to the belt, only about .015 of the height in front of the belt. The open coat lies behind that line; a far lapel that bulges in front of it looks wrong. The back edge of the hanging sleeve IS the back outline from shoulder to wrist; soft bend at the elbow, forearm and cuff tilted a little forward.

## 3. Hair: back, sides, front
Three forms in this order, each with its own outline. Clumps of different width, each with one point; notches at different heights. Neat hair has a smooth outline, spikes along it mean wild. Pulled back hair runs into the tie; the ponytail bends up first, then falls and splits.

## 4. Shade, light, line
- Two flat tones, hard edge. A shade runs out in a point; a flat end looks cut out.
- Hair light: one band at the same height on fringe, sides and ponytail, short pointed strokes and a zigzag at each side.
- Skin shade: under the fringe, inner corner of the eye, under nose and lower lip, along the hair, the neck. Grey strip under the lid on the white only.
- Outer line .006 of the head height, inner lines half, folds thinning out to nothing. Corners of lapels, cuffs and hems stay sharp in the line too: draw it in pieces that meet there.

## 5. Feelings
Never draw quick new feelings for a sheet: it shows at once. A flat mouth and moved brows are not an expression.
- Use the accepted set, `expressions({...})` (`character.md`): lips with their own colour, teeth with a shade at the corners, creases at nose and eyes, soft blush, water, dark rings, eyes that change their whole form.
- New look of an accepted character: **carry the accepted parts over**. Same proportions = one factor from iris distance to iris distance; eyes, brows and marks sit on the iris line, the mouth on its own line; only the colours change. Then match the lights in the eyes and lower the chin for open mouths (.02 to .10 of the lower face).

## 6. A base under every joint
Under every seam (crown, neck in the collar, scarf turns, belt, boot tops) lies one plain form in the same colour. Look for gaps with the tool: draw the figure once on pure green (#00FF00), about 2000 pixels wide, then `python scripts/gaps.py picture.png sheet.png`. It lists every green island and shows them; each one must be a real opening (arm and body, two strands), all others are faults.

## 7. A hanging hand (back of the hand to us)
A closed form with three lines on it is a mitten. Draw it large, about 550 units high, and shrink it. Shares of the length wrist to longest tip:
- Wrist .34 wide, back of the hand .45, widest at the knuckles; knuckles at .45 of the length, tip of the thumb at .70.
- Fingers bend at the second joint (.72): they turn a little towards the thumb, and everything below the joint lies in shade. Ring and little finger disappear behind their neighbour, their tips end at .92 and .78.
- Small real gaps, with the ground showing: thumb to index, index to middle. The other fingers touch.
- **Details that make it a hand:** short curved crease and shade at each knuckle, faint tendons in the shade colour, two or three creases at each finger joint, nails with a light on thumb, index and middle finger, shade at the outer edge.
- Creases and nails in soft brown and a third of the outer line. In black and thick they look like cuts.

## A figure in the wind
**One direction for everything loose:** ponytail, side locks, loose scarf ends, coat skirt and belt ends all go the same way, heavy cloth less than hair. The side facing the wind lies close to the body, the other side flies out; hair that hangs still beside a flying ponytail looks wrong.
**Ponytail:** one main mass with three or four split ends, one long thin strand above it and one below, each ending in a curl. Shade on the lower side, light streaks across the upper side.
**Coat skirt that flies:** the hem runs in waves, and where the front edge turns over you see the lining. Above the turn the trim lies on the outside, below it on the lining side; there its both edges need a line.
**Keep what the stance does not change:** put the approved view on the new stance at the same scale first; head, chest, belt and hands usually fit with a small shift, only what moves is drawn new. Compare the old view before and after byte by byte when its code gets a new option.
**After joining old and new parts** look for gaps at the seams: neck behind the locks, shoulder under the scarf, shirt beside the belt end, sleeve behind the coat.
**Shades inside hair and cloth end in a point.** A shade whose last side closes straight across shows as a hard corner; let start and end meet on the edge line of the form. The same for strands: their root lies under the form in front.
**Final picture:** render 1.5 times larger and shrink it; a direct render shows tiny ticks in long lines.

## Bent arms and fists in front of the chest
**Bent arm:** upper arm and forearm are one sleeve form with the elbow as its lowest point; folds gather inside the elbow. Then in this order: dark inside of the cuff, hand, front rim of the cuff over the wrist.
**Upright fist, back of the hand to us:** a block with a flat side; four fingers as short rolls that step down towards the wrist, each with a thin shade under it and a line that starts in the middle of the hand and swells at the knuckle; the tip of the thumb looks out behind the index finger; wrist narrower than the fist.
**Knees together:** thighs touch at the knees, lower legs go outwards, coat skirt spreads. Shade the hips as one form that ends at the creases, not as single patches.
**A pose seen from the front may be mirrored,** but something must break the symmetry: ponytail to one side, belt ends, a small tilt of the head.
**Head size belongs to the pose:** leaning forward or crouching makes the head larger against the shoulders (about a tenth); check head width against shoulder width in the picture.
**Ear between lock and cheek, front view:** draw the whole ear, also the part behind the cheek: a round lobe whose line runs on until it disappears behind the jaw line, lobe in light, upper part in the shade of the hair. An ear shape that ends beside the cheek leaves a straight cut and a gap.
**Every form that goes behind another one is drawn further than it is seen.** Check at 10 times the size where two forms meet: ear and cheek, neck and scarf, wrist and cuff.

## A bowed, sad figure
**Bend the finished head, do not draw a new one:** run every point of the approved three-quarter head through one smooth map. Seen a little from above the crown grows (about 1.2), the part below the eyes gets shorter (.97), the eye line tilts 13 to 15 degrees, the chin moves back towards the chest. The near eye stays the fixed point. Same face, no redrawing.
**Gravity:** the head tilts, loose hair does not. Side locks hang straight down, the ponytail falls over the back of the neck and rests on the shoulder.
**Feeling in the body:** shoulders low and forward, arms straight down without tension, hands open, coat closed and heavy, legs almost straight, feet close. Lids low, eyes on the ground, brows up at the inner end.
**The inside of a scarf or collar is one band** that runs on behind neck and jaw from one side to the other, drawn before the neck; its top edge ends at the jaw line and at the hair, never in the open. Two short pieces left and right look cut off before they reach the neck.
**A scarf is wrapped, not laid on:** two or three rolls round the neck. Each comes from the back of the neck, sags in front and goes up again on the other side, where it disappears **behind** the jaw. Order from back to front: neck, inside of the scarf (dark), lower roll, upper roll, far lock, ear, face, near lock. Chin and jaw always lie in front of the scarf; an end that stops with a corner beside the chin looks like a cloth held before the face. Folds follow the rolls as long flat U-lines, a band of shade lies under each roll. It turns with the neck: high at the back, low in front. The roll lies close to the neck: between hair and scarf only a narrow strip of skin shows, about .06 of the head width, all of it in the shade of the hair. A wide bright strip makes the neck look thick.
**Shade on a trim** uses the same points as the trim itself; with its own points it runs over the line.

## Hands on hips, legs apart
**Arm:** the elbow is the outermost point, a little lower than the middle between shoulder and belt. Upper arm goes out and down, forearm comes back in; between arm and waist lies one clear open triangle. Folds gather in the crook of the elbow and at the shoulder seam.
**Hand on the hip, back of the hand to us:** thumb hidden behind the waist, four fingers point forward and down. The index finger lies highest, arched at its middle joint; middle and ring finger lie together; the little finger is spread away below. The coat, not the ground, must show between the fingers. Wrist bent, in the shade of the cuff.
**Legs apart:** both feet turn outwards, knees over the feet, the coat skirt opens wider: the shirt and the trousers behind it must reach that far.
**A confident face** may mix parts of the accepted set: eyes and brows of one expression, the mouth of another. Mix whole parts, never redraw them.

## A walking step, seen from the side
**Longest moment of the step:** front leg stretched, heel on the ground, toes up about 20 degrees; back leg on the toes, heel up, knee a little bent. Feet nearly one leg length apart, the crotch in the middle above them, head and trunk upright.
**Arms against legs:** the near leg is in front, so the near arm swings back and the far arm forward, elbows a little bent, both sleeves as one form each.
**Front hand, seen from the thumb side:** thumb and index finger with the back of the hand in the light, palm and the other three fingers in shade; the thumb lies over the fingers, its line runs up into the wrist. Middle, ring and little finger step back one behind the other.
**What trails behind:** ponytail, loose scarf end and the back edge of the coat point against the direction of the walk; the front edge of the coat opens over the front thigh, and between the legs a piece of the lining shows.
**Trunk not in strict profile:** the chest turns a little to us while the head stays in profile, so both lapels show and the figure does not look flat.

## Weight on one leg, and a waving arm
**Nobody stands on both legs alike.** Hip over the standing leg out and up, shoulders tilted the other way, standing foot in under the head, free foot a little out, head about 5 degrees towards the higher shoulder.
**One smooth map over the finished body** does it (hip shift about 3 % of the body height, belt tilt 5 degrees, shoulders 3), never part by part: lines, shades and clips move together. Head and scarf stay out of it.
**Waving arm:** the upper arm hangs down close to the body, only about 25 degrees out, the elbow is low, a little above the belt; only the forearm goes up, leaning about 15 degrees outwards. The hand is at the height of the chin, palm to us, thumb towards the head. An upper arm lifted sideways to shoulder height makes the whole arm look flipped, however good the hand is.
**Bent sleeve:** the forearm lies in front of the upper arm, its inner line runs on into the bend and ends there; two or three folds start from that line; the elbow is a round tip at the bottom. The cuff lies in front of the wrist, its back edge behind it, and is at most 1.6 times as wide as the wrist.
**Open hand:** middle finger tallest, ring and index 10 degrees to either side of it, little finger 25, thumb 40. The whole hand leans with the forearm.
**Someone says "flipped" or "wrong side":** check the whole limb from the shoulder down before redrawing the hand.
**Pose without a picture:** keep every accepted part, draw only the limb that changes, then shift the weight.
