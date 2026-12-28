# python gaps.py picture.png sheet.png   finds places where the pure green ground (#00FF00) shows through inside a figure
import cv2, numpy as np, sys
m = cv2.imdecode(np.fromfile(sys.argv[1], np.uint8), 1).astype(int)
g = ((m[..., 1] - np.maximum(m[..., 0], m[..., 2])) > 70).astype(np.uint8)
n, _, st, _ = cv2.connectedComponentsWithStats(g, connectivity=8); H, W = g.shape
o = sorted([[int(v) for v in s] for s in st[1:] if s[0] > 0 and s[1] > 0 and s[0] + s[2] < W and s[1] + s[3] < H and s[4] >= 14], key=lambda s: -s[4])
print(len(o), 'green islands (x, y, width, height, pixels):'); [print(' ', s) for s in o]
T = []
for x, y, w, h, a in o[:44]:
    c = max(w, h) // 2 + 60; p = np.pad(m.astype(np.uint8), ((c, c), (c, c), (0, 0)), mode='edge'); cx, cy = x + w // 2, y + h // 2
    t = cv2.resize(p[cy:cy + 2 * c, cx:cx + 2 * c], (200, 200)); cv2.putText(t, f'{x},{y}', (3, 12), 0, .4, (255, 0, 255), 1, cv2.LINE_AA); T.append(t)
while T and len(T) % 11: T.append(np.full((200, 200, 3), 255, np.uint8))
if T and len(sys.argv) > 2: cv2.imencode('.png', np.vstack([np.hstack(T[i:i + 11]) for i in range(0, len(T), 11)]))[1].tofile(sys.argv[2])
