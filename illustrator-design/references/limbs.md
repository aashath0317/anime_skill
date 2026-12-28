# Limbs of a flat figure, and moving a finished coat
**Clothed limbs with folds, cuffs and the right side of the hand: `causes.md`** (`think`, `clothArm`, `clothLeg`). This page is for simple flat figures and for long series of phases, where the same measured widths are used every time.

A turned limb looks cut, a limb pulled from one drawing into another looks like rubber. So an arm or leg is **drawn again from its joints** every time: two width lists run along the bones, the outer side of the joint is round, the inner side folds to one corner. Tried on 16 phases of a walk, 18 of a run and a leap with a deep landing: no gap, no loop.

```
var H = [650, 940], A = [830, 1500], K = knee(H, A, 440, 385, 1);          // the knee follows from hip and ankle
var L = limb(g, "Near trouser leg", [H, K, A], { right: [[0,84],[0.7,72],[1,65],[1.42,72],[1.53,58]], left: [[0,92],[0.7,70],[1,62],[1.38,74],[1.53,58]], to: 1.53, fill: C.dark, shadeFill: C.darkD, line: C.ink, width: 4 });
```
1. **Measure once** in the finished drawing: hip, knee, ankle, shoulder, elbow, wrist, and the distance from the bone to the outline at five to seven places. The same lists for every pose. Wider just above a hem or cuff, narrower at it.
2. **Place feet and hands first**, then `knee()`. Lengths stay the same, so the pose is right or it does not reach: then lower the hips.
3. Hand with cuff and boot are finished drawings, moved to `A` and turned with `L.C` (direction of the second bone). The sleeve ends **under** the cuff (`to: 1.76`), otherwise there is a gap when the arm bends.
4. Running or pushing: a fist, not the open hanging hand.
5. The foot turns first on the heel, then stands, then turns on the ball; last the toes bend. Nothing goes below the ground line.
6. Near and far limb: `causes.md`, 2 and 7.
7. Coat, tail, scarf, belt ends: `bent(function (q) { ... }, function () { coat(L); })` moves the points of the finished drawing. Fixed at the belt or the tie, more towards the end (power 1.1 to 1.4), front edge and back hem by different amounts.
8. The upper body leans round the hips, the head turns back by about half of it.
9. **Look at a sheet of 8 to 16 phases before anything is finished:** one ground line, one head size, no elbow behind the back, no hand in the belt.
