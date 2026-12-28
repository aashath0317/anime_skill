# Drawing from a reference picture

**The finished drawing is drawn, not traced** (`draw-with-understanding.md`). A traced figure looks generated, and people see it at once. Tracing below only serves to measure, or for a quick look at a pose.

**A large, clean, flat picture that belongs to the user** (drawn lines, flat colours, the subject at least 900 pixels high): `python scripts/trace.py picture spec.json out.json` measures it: colour areas and ink as smooth curves with few points, every part apart and named (needs Python with numpy, opencv, scikit-image). The spec at the top of the file names the colours (light first, then the shade) and the parts from the front to the back with a rough area each. Look at `out.svg` beside the picture. Colours that are alike in two parts (hair and trousers, skin and beige trim) need separate areas. A figure that must move: `references/body-from-pictures.md`. A small or soft picture: do not trace it, ask the user for a large one with one figure and give the prompt. For everything else measure by hand as below.

For a picture the user gave and wants redrawn. If they want only its *style*, take line width, number of colours, proportions and way of shading, and draw something of their own subject. Not sure which: the words "redraw", "same", "this character" mean the first. A picture of somebody else's famous character or logo: say so before copying it.

1. Board = size of the picture (`new --size=` its width x height). Then a point in the picture is the same point on the board.
2. **Measure, do not guess:** `node $AI grid <folder> <picture> x0,y0,x1,y1` gives a close-up with a grid, the number stands at each strong line. Head, eyes, chest, each limb, hands: one close-up each, about 200 to 500 units wide, eyes 100 to 200.
3. Read the colours from the picture (`ffmpeg -i pic -vf crop=8:8:X:Y,scale=1:1 -f rawvideo -pix_fmt rgb24 - | xxd`), join shades that are almost equal, name them.
4. Write one part after the other from the back to the front: outline first, corners marked, then shades, then folds. Mostly symmetric things: one side by measure, the other with `both`, then what differs.
5. Continue parts under their neighbours although the picture does not show it.
6. `node $AI look <folder> x0,y0,x1,y1 --ref` puts the reference on the left and the drawing on the right. For your own eyes: show the user the finished drawing, not the comparison, unless they ask.
7. Hair: `strand()`, one call per strand, never one outline with many tips.
8. Order of correction: outline and proportions, eyes, hair tips, mouth and nose, folds. Two or three rounds are normal.

Do not use Illustrator's automatic tracing: hundreds of points, no parts, no names.
