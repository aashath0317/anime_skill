# Healing: turning a fault into a rule

Rules live in `faults.json`. What went wrong on this computer, how often and in which drawing, stays private in `~/.claude/illustrator-lessons`.

## When a fault happens
1. **Read it.** `FAULT` names part, line and message. No idea why: make the smallest drawing that still fails.
2. **Repair the drawing** and see it work.
3. **Will it come again?** A typing mistake: no rule. A trap of Illustrator or of this old JavaScript, or something you had to find out: yes.
4. **Teach it:**
   - in the script text: `node $AI learn --id=... --where=source --pattern="..." --bad="..." --good="..." --say="what to write instead"`, with `--replace="..."` only when the replacement is always right
   - in the message of Illustrator: `--where=error`, and `--action=wait` or `--action=start` if trying again helps
   - the good example is a correct line that looks as similar as possible. That is what keeps a rule from being a nuisance.
5. `node $AI selftest --quick`. If a rule fires on something correct later: `undo` or `forget <id>`.

## When a rule is not enough
A fault in the engine or a missing check (something you saw with your eyes that numbers could have found) needs a change of the scripts.
- Lock and backup with the shared tool, if it is there: `node <skills>/easy-saas-film/tools/learn.mjs open illustrator-design --why="..."`, change, `node $AI selftest`, then `learn.mjs close`. Without it, copy the skill folder first.
- Add a test to `selftest()` that fails before the repair and passes after it.
- `selftest` draws in a document of its own and refuses to run while unsaved documents are open. Do not go round that: a test of this skill crashed Illustrator with two unsaved drawings open.

## What is never learned
Subjects, characters, compositions, colour palettes, jokes. Taste ("lines thinner", "less shade") only when it was asked for in general: add it to `craft.md` in the place of the old sentence, not beside it. Tell the user in one or two sentences what the skill does differently from now on. Never push to GitHub unasked.
