---
name: illustrator-design
description: Draws finished, editable vector designs directly in Adobe Illustrator - characters, illustrations, icons, stickers, badges, posters, social graphics, patterns, logo ideas, or a clean redraw of a reference picture - on named layers in the user's open Illustrator, checks its own drawing, repairs faults and learns from them. Use it whenever the user mentions Illustrator, an .ai or vector file, "draw me", "make a character", "use this reference", "redraw this as vector", an icon set or flat illustration, and for changes to a drawing made this way. Design only - for anything that moves (animation, After Effects, video, logo promo) use the film skills instead.
---

# Illustrator design

You write a drawing as a short script; the tool draws it in the user's Illustrator, checks it with numbers, repairs what it can and shows you a picture. **You are the eye:** the numbers find faults, only looking finds an ugly face.

Design only. Nothing moves here: no keyframes, no After Effects. If they want it to move later, draw it so that it can (`references/craft.md`, "Parts").

`AI=<this skill>/scripts/ai.mjs` (`node $AI` alone lists every command).

## Steps
1. **`node $AI doctor`**. Illustrator is started if it is closed.
2. **What is it for?** Take subject, use, size and style from the request. Ask one question only if the answer changes the drawing and nothing in the request hints at it. Someone else's logo: ask for the official file, never redraw it from a picture.
3. **`node $AI new <folder> --name="..." --size=2000x2000`** (a person in a pose: add `--kind=figure`). Read the starter once (it shows every tool), then replace all of it. Folder: where the user keeps the project, not a temp folder.
4. **Plan before points.** Write at the top of `drawing.jsx`: the idea in one line, a palette of 5 to 9 colours, the big shapes with their sizes, the order of the layers. With a reference picture read `references/draw-with-understanding.md` first: the picture is studied, then drawn; it is never traced into the result. Read `references/craft.md` before the first drawing of a session. **A person, animal or creature: read `references/character.md`** and start with `new ... --kind=character`; it brings joints, eyes, mouths and hands that are ready to move.
   - **A body in any pose, or cloth that bends, wraps, hangs or flies: `references/causes.md`.** Work the pose out with `node $AI think <folder> pose.json` before you draw it: it finds the elbows and knees, says what lies in front, which side of the hands we see and what cannot be, and shows a dressed doll. No pose is learned by heart. Simple flat figures: `references/limbs.md`.
   - An anime face or figure: `references/anime-look.md`, proportions from three sides, hair in three parts, shade, light and line.
5. **Draw in three rounds**, `node $AI draw <folder> --preview` after each (seconds, without Illustrator), the last one with `draw <folder>`: big shapes (does it read when small?), then details and shade, then lines and faces.
6. **Look.** Open `check/board.png`, then close-ups with `node $AI look <folder> x0,y0,x1,y1` of the face, the hands and every place where parts meet. A character also needs `node $AI poses <folder>` and `node $AI faces <folder>`: eight poses and every expression as a picture. Correct every `LOOK` line, or accept it on purpose by copying the words in its square brackets: `board({ ..., accept: ["blunt:Crown/Crown"] })`. The numbers miss much: gaps in hands, a flap over an edge, pinholes between two shapes.
7. **Leave it open in Illustrator** and tell the user its document name. It is not saved until someone saves it: offer `node $AI save <folder> --as=ai,svg,pdf,png`, or save when they asked for files.
8. **Learn** (below).

Changes later: edit `drawing.jsx` and draw again. If the user changed the document by hand, the tool notices, leaves it alone and draws into a new document. For a change to one part ("only the nose") use `node $AI patch <folder> change.jsx`: it works in the open document and touches nothing else, also after changes by hand. Put the same change into `drawing.jsx`.

## The user's Illustrator is not ours
- Never close Illustrator or a document you did not make, never force it to stop. Work without a name or a file may be open there.
- **It has crashed** (`doctor` says the script part does not answer): first `node $AI rescue <folder>`, which saves all unsaved work without scripts. Then tell the user what happened and ask them to restart it. Then find the command that did it, in small steps, with nothing unsaved open.
- **`poses` and `faces` do not use Illustrator:** they draw the same script in a quick preview (Chrome or Edge, seconds). A broken script shows there first. They also bring `parts.json` up to date. `--illustrator` makes the sheet in Illustrator itself: thousands of shapes, it can hang for a long time.
- **Slow is not crashed, and never cut a drawing off.** A small drawing takes 2 seconds, one with 2,000 shapes half a minute. Run `draw` without a time limit of your own (large ones in the background): a script that is stopped from outside froze Illustrator for up to 25 minutes, three times. If it does not answer: wait, ask `doctor`, never send a second drawing into it. A dialog may be open: ask the user to look.

## Healing: what happens by itself and what you do
| Level | Who | What |
|---|---|---|
| While drawing | the tool | removes double points, calms curves, starts or waits for Illustrator, writes `var` for `let`. One broken part is reported with its line, the rest is drawn |
| After drawing | the tool, then you | `LOOK` lines: blunt tips, edges that cross themselves, cut-off or invisible shapes, twin colours, tiny text |
| For next time | you | a new fault becomes a rule, tested before it counts |

A **new fault** (one that came back, or cost more than one try): read `references/healing.md` and teach it with `node $AI learn ...`. The tool accepts a rule only if it catches the bad example, leaves the good one alone and does not hit the working engine; `undo` takes it back. Look at `node $AI faults` at the end of a job: does something there need a rule?

Learn craft and faults only. **Never** put a subject, a character, a face or a composition into the rules: each design must be new and grow from its own subject and brand. Matters of taste go in only with the user's own words.

## Is it good? (before you show it)
- **Small test:** at the size of a thumb, is it still clear what it is?
- **Shape test:** filled with black, is the outline interesting, or a potato?
- **One light:** every shade lies on the same side.
- **Line test:** outer lines thicker than inner ones, pointed ends sharp, no lumps where lines meet.
- **Own idea:** would the same drawing fit any other request? Then it needs one detail that belongs only here.
- Nothing touches the edge by accident, and every layer and part has a name a designer understands.
