# Craft

## Tools (details in `scripts/engine.jsx`, examples in `assets/starter.jsx`)
| Tool | For |
|---|---|
| `board({name,width,height, print, bleed, accept})` | first line. `print: true` = CMYK, `bleed: true` = shapes may run over the edge |
| `layer(name, fn)`, `group(c, name, fn)` | order: later is on top |
| `part(c, name, pts, {fill, line, width, tips, noLine, inside: fn})` | almost everything: colour, details held inside by a mask, outline on top |
| `shape(c, name, pts, fill, {line, width, opacity})` | one closed shape. `pts` may be SVG path data. `opacity` 0 to 100, also for `oval` and `box`; two see-through shades on top of each other get darker, so make them one shape |
| `line(c, name, pts, colour, width)` | open line of one width: seams, stitches, mouths |
| `pen(c, name, pts, colour, width, mode)` | ink line that thins out: folds, hair, wrinkles. `"start"`, `"end"` = the thick side, for a line that grows out of another line; `"both"` in open space; `"long"` = even with thin ends |
| `oval(c, name, cx, cy, rx, ry, fill, {line, width})`, `box(c, name, x, y, w, h, round, fill, {...})` | |
| `text(c, name, str, x, y, {font, size, fill, align, tracking, leading, outline})` | y = top of the text. Live text unless `outline: true` |
| `both(fn, axis)`, `place({x, y, scale, turn, around}, fn)` | mirror; move and turn. `both` mirrors the shade too: draw shades by `side`, or outside of it, so the light stays on one side |
| fill `{from, to, angle, kind}` | gradient: 0 = left to right, 90 = top to bottom |

`drawing.jsx` is a normal script: write small functions and loops for waves, stars, fingers, stitches.

Points: `"120,40 200,60* 260,140"`. Smooth through every point, `*` = corner. A few well placed points beat many: put them where the direction changes most, and mark a corner wherever cloth folds or two forms meet. A bump in a curve is nearly always a missing `*` or one point too many; short round ends with several smooth points close together swell up like a bone, so mark the points beside the end as corners.

## Shapes first
- Big, middle, small: one form clearly the largest, a few middle ones, a little fine detail near the point of interest. Equal sizes look like a pattern.
- Tilt something: head, hat, held object. Perfect symmetry looks stiff; use `both` for the build, then break it with hair, a bag, a gesture.
- Cartoon figure: 3 to 4 heads tall is cute, 6 to 7 natural. Eyes sit near the middle of the head, not in the upper third. Hands at rest: a mitten with one or two finger lines. Hands that hold something: palm behind the thing, one rounded box per finger in front, the thumb across; vary their length and tilt.

## Colour
- 5 to 9 colours, one main colour, one that stands out and covers little. Names, not numbers, in the script (`C.coat`, `C.coatD`).
- Shade is not the same colour with black: turn it a little to blue or violet and make it stronger. Skin shade goes to red.
- The figure must stand out from the ground in light and dark, not only in colour.

## Shade and line
- One light. Shades are flat shapes inside `inside:`, drawn over the edge so that the mask cuts them clean.
- Under every overlap (collar on shirt, hair on forehead) a thin dark shape: it gives depth cheaply.
- Outlines, in % of the board: about 0.25 outside for a detailed figure, 0.4 for children, stickers and icons; inside half to three quarters of it. Line colour: a very dark tone of the thing, not pure black. No outlines at all is a style too: then the shades must do the work.
- Pointed hair, leaves, stars: `tips: true`, otherwise the round line makes them blunt.
- Nose and mouth are what people look at first after the eyes. For a natural or anime face a "v" and two dashes are too little: the nose is a small soft shade with two short nostrils in it, the mouth two dark lines that are thicker at the corners and stop short of the middle, a light shade above, a darker small one for the lower lip. Mouth about half as wide as the distance between the pupils. Very simple cartoon faces: one line each, never a lens shape.

## Parts (when it may move later)
One part per thing that can turn, continued under its neighbour, left and right never merged. For figures `piece()` and `limb()` do this (`character.md`); for other things (a door, a lid, a wheel) use `piece()` with its joint too. That is all this skill does for animation.

## Kinds of work
- **Icon set:** one grid, one line width, one corner radius, the same amount of detail. Draw all on one board first, look at them small.
- **Poster, social picture:** one thing to see first, then the words. Text at least 1.5 % of the height, its lines on the edges of other things.
- **Sticker, badge:** a closed outer shape, a light border round it.
- **Logo ideas:** black first. Three different ideas, not three versions of one. Works at 16 px.
