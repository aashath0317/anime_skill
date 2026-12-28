# A body from the user's pictures

## First: a pose is a complete drawing
Poses made by turning the parts of one drawing look wrong: shoulder, hair and hands look cut. When an arm goes up or a leg comes forward, shoulder, folds and lengths change; a turned part cannot show that. The same poses measured as whole figures were right at once.
- **Every key pose is one picture, studied and then drawn as one whole figure without a cut at any limb** (`draw-with-understanding.md`). Tracing it (`trace.py`, one part, `only` areas) shows the pose fast, but the traced look is not good enough: blunt colour in the hair tips, blobs for shades. One large picture per pose: ask for it with a prompt, attach the earlier pictures so that size and clothes stay the same.
- Apart from the figure only what swings by itself: ponytail, scarf ends, coat tails, sash ends. And the face, when it changes in the pose.
- Joints (below) only for small movements of a pose that stays as it is: breathing, a nod, a hand that turns a little, up to about 15 degrees. Never for a new pose.
- The four sides of the figure stay useful: as reference for every prompt and for standing.

## 1. The pictures (give the prompts, one figure per picture, 2:3, at least 1,300 x 2,000)
Say in every prompt: the reference pictures, one single figure that fills the height, same clothes and proportions, sharp ink outlines, flat colours with one hard shadow, plain light grey ground, no text.
- **Front, three-quarter, back:** arms stretched down and away from the body at 40 degrees, empty space between arms and coat, hands open, legs a little apart.
- **Side:** exact profile, both arms stretched straight forward, so that nothing covers the side of the body.
- **Heads** of three-quarter, side and back as own large pictures (3:4). A sheet with several figures is only good for posture and rhythm.
- The other side is the mirror image. Eye colour, sash and hair are the things a generator changes: name them.

## 2. Areas and joints (small movements only)
- `scripts/trace.py`: one entry per part with a rough polygon and the few colours it may have. Part in front first: hand, lower arm, upper arm, belt, body, coat halves; foot, lower leg, upper leg.
- `scripts/joints.py`: `limb()` finds the largest circle inside the limb at shoulder, elbow, knee, ankle. **The outer part ends in that circle, the inner part gets a ring in ink and a disc in its colour below everything.** So nothing sticks out and nothing gapes. What the round end leaves over at the shoulder belongs to the body: give the body the polygon of the arm as well.
- Never let two parts share pixels of the same colour without a border: trousers, hair and shirt are nearly alike.

## 3. What the picture does not show
Under every part that moves away there must be something: thigh up to the hip below the coat (colour without outline, front and back line drawn apart), hips behind the coat, chest behind the near arm (side), coat, collar and hair behind a ponytail (back). In the side view the far arm and leg are the near ones once more, moved and darker. Shadows that one part throws on another (hem of the coat on the thigh) stay out of the moving part.

## 4. Heads
A large head goes onto the small figure with `under([scale,0,0,scale,x,y])`: match eye and chin, for the back the ears. The scale is about .2 to .25; if its lines get thinner than those of the body, give the ink shape a line of its own colour. The front head with `expressions()` fits the same way.

## 5. Test
`poses` with the standard list for front, three-quarter and back; for the side a list of its own: stands, two steps, runs, bows, reaches up, arm bent (turn plus = clockwise, arms point forward at 0, hang at about 84). Look at shoulders, inside of the elbow, hip, and behind long hair when the head tilts. White spots = a hidden part is missing.
