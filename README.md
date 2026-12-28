# Anime and illustration skill for Claude Code

Teaches Claude to draw characters and illustrations as clean, editable vectors: anime faces, expressions, hair, hands, clothes, poses and whole figures. Claude writes the drawing as a short script, a tool draws it, checks it for faults and shows a picture, and Claude corrects what looks wrong.

The skill is called `illustrator-design` and lives in the folder of the same name.

## It learns causes, not poses
Nobody can learn every pose. So the skill works a pose out from what causes it: bones that keep their length, joints that bend one way, cloth that is held, bunched up or stretched, weight and wind. It knows how a sleeve folds with the arm, how a scarf goes round a neck, how a coat lies over a raised thigh, how a hand closes round a handle, and what lies in front. A plain test doll shows the pose in about a second, before anything is drawn.

## How it improves
Every picture below is drawn by Claude with code. After each correction the lesson went into the skill as a rule, so the next drawing starts from there.

**Whole figure:** from a stiff first try to poses with wind, fists and a bowed head. The running figure is the first one whose limbs and cloth come from the laws above.

![Whole figure, first try and now](docs/progress-figure.png)

**Face:** calmer eyes, neat hair in three parts, and a soft chin instead of a triangle

![Face, first try, in between and now](docs/progress-face.png)

![Chin and ears, before and now](docs/progress-chin.png)

**A hand seen from behind took six tries.** The rule that came out of it: check first on which side the thumb must be, then build the hand from far to near.

![The hand from behind, six tries](docs/progress-hand.png)

**Mouth from the side:** an open mouth is a real opening in the outline of the face, not a wedge on the cheek

![Mouths from the side, before and now](docs/progress-side.png)

**Feelings:** brows, eyes, mouth, skin and water change together

![Feelings, before and now](docs/progress-feelings.png)

The character in these pictures is only an example. She is not part of the skill.

## What it knows
- **Anime look:** proportions of a face from the front, three-quarter and side, hair in three parts, light, shade and line (`references/anime-look.md`)
- **Expressions:** building blocks for eyes, brows, mouths, tears, blush and sweat that change together
- **Any pose:** where elbows and knees go, what lies in front, which side of a hand we see, how sleeves, trousers, scarf and coat fold, wrap and fly, where a foot stands (`references/causes.md`)
- **Drawing from a reference:** study first, then draw, instead of tracing (`references/draw-with-understanding.md`)
- **Checking itself:** gaps, blunt tips, cut-off shapes, hidden edges; new faults become tested rules

## What you need
- [Claude Code](https://claude.com/claude-code)
- [Node.js](https://nodejs.org) 18 or newer
- Adobe Illustrator for the finished `.ai` file (made and tested on Windows)
- Chrome or Edge for the quick previews
- Python with `numpy` and `opencv-python`, only for the measuring tools

## Install
Copy the folder `illustrator-design` into your skills folder:

- Windows: `%USERPROFILE%\.claude\skills\`
- Mac: `~/.claude/skills/`

Start Claude Code again and ask, for example: "Draw me an anime character in Illustrator."

To see poses at once, without Illustrator:
```
node illustrator-design/scripts/ai.mjs new my-figure --kind=figure
node illustrator-design/scripts/ai.mjs draw my-figure --preview
```

## Test
```
node illustrator-design/scripts/ai.mjs selftest --quick
```
This runs without Illustrator. Without `--quick` it also draws test shapes in Illustrator, so save your open work first.

## Good to know
- Ready-made hands (`handArt`) are not part of this copy. The simple hands (`hand`) and the hands built from bones (`clothHand`) are.
- The laws draw body, clothes and hands as a base. Face, hair and everything that makes a person special are still drawn by hand.
- The rules teach how to draw. They hold no finished character, so every design starts fresh.
