# tools/ship/nedoSheets.py -- H99. Procedural sheets for NeDO's trainer (nedoTrainCpu.py): a rectangular grid sheet, random size and spacing, random pins and pin motion,
# a sphere body that may sit under, beside or far from it. Never 21x21 (H96's sheets).
import json, math, torch
from nedo.train.dataset import Sequence

LOG = None   # set by nedoTrainCpu.py: every sampled sheet is appended here

def icosphere(subdiv=2):
    t = (1 + 5 ** 0.5) / 2
    v = [(-1,t,0),(1,t,0),(-1,-t,0),(1,-t,0),(0,-1,t),(0,1,t),(0,-1,-t),(0,1,-t),(t,0,-1),(t,0,1),(-t,0,-1),(-t,0,1)]
    f = [(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),
         (3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]
    v = [tuple(c / math.sqrt(sum(x * x for x in p)) for c in p) for p in v]
    for _ in range(subdiv):
        cache, nf = {}, []
        def mid(a, b):
            k = (min(a, b), max(a, b))
            if k not in cache:
                p = [(v[a][i] + v[b][i]) / 2 for i in range(3)]; n = math.sqrt(sum(x * x for x in p))
                v.append(tuple(x / n for x in p)); cache[k] = len(v) - 1
            return cache[k]
        for a, b, c in f:
            ab, bc, ca = mid(a, b), mid(b, c), mid(c, a)
            nf += [(a, ab, ca), (b, bc, ab), (c, ca, bc), (ab, bc, ca)]
        f = nf
    return torch.tensor(v, dtype=torch.float32), torch.tensor(f, dtype=torch.int32)

class SheetDataset:
    SIDES = (8, 16)          # inclusive range of vertices per side; 21 is never drawn
    def __init__(self, config, *, device=None):
        self.config = config; self.queue = []; self.paths = [None] * 64
        self.sphere_v, self.sphere_f = icosphere(2)
    def __len__(self): return len(self.paths)
    def sample(self, generator, *, steps, factor):
        r = lambda: float(torch.rand((), generator=generator))
        ri = lambda lo, hi: lo + int(torch.randint(hi - lo + 1, (), generator=generator))
        W, H = ri(*self.SIDES), ri(*self.SIDES)
        s = 0.015 + 0.025 * r()
        xs = (torch.arange(W, dtype=torch.float32) - (W - 1) / 2) * s
        zs = (torch.arange(H, dtype=torch.float32) - (H - 1) / 2) * s
        X, Z = torch.meshgrid(xs, zs, indexing="xy")
        rest = torch.stack([X.flatten(), torch.zeros(W * H), Z.flatten()], -1)
        faces = []
        for j in range(H - 1):
            for i in range(W - 1):
                a, b, c, d = j * W + i, j * W + i + 1, (j + 1) * W + i, (j + 1) * W + i + 1
                faces += [(a, c, b), (b, c, d)] if (i + j) % 2 == 0 else [(a, c, d), (a, d, b)]
        faces = torch.tensor(faces, dtype=torch.int32)
        # placement: tilt about x by up to 90 degrees (hanging vertical to flat)
        tilt = (math.pi / 2) * r()
        ct, st = math.cos(tilt), math.sin(tilt)
        rot = torch.tensor([[1, 0, 0], [0, ct, -st], [0, st, ct]], dtype=torch.float32)
        initial = rest @ rot.T
        pinned = torch.zeros(W * H, dtype=torch.bool)
        mode = ri(0, 4)
        if mode == 1: pinned[0] = pinned[W - 1] = True                                  # two corners
        elif mode == 2: pinned[:W] = True                                               # one edge
        elif mode == 3: pinned[0] = True                                                # one corner
        elif mode == 4: pinned[torch.arange(H) * W] = True; pinned[torch.arange(H) * W + W - 1] = True  # two edges
        n = steps; dt = 1 / (30 * factor)
        idx = pinned.nonzero().flatten()
        pins = None
        if len(idx):
            motion = ri(0, 2); speed = 2.0 * r(); axis = torch.nn.functional.normalize(torch.randn(3, generator=generator), dim=0)
            frames = []
            for k in range(n + 1):
                t = k * dt; p = initial[idx].clone()
                if motion == 1: p = p + axis * speed * 0.3 * t
                elif motion == 2:
                    a = speed * t * torch.where(initial[idx, 0] < 0, -1.0, 1.0)[:, None]
                    y, z = p[:, 1:2], p[:, 2:3]
                    p = torch.cat([p[:, :1], y * torch.cos(a) - z * torch.sin(a), y * torch.sin(a) + z * torch.cos(a)], -1)
                frames.append(p)
            pins = torch.stack(frames)
        radius = 0.05 + 0.15 * r()
        where = ri(0, 2)
        centre = torch.tensor([0.0, -radius - 0.01 - 0.1 * r(), 0.0]) if where == 0 else (
                 torch.tensor([0.3 * (r() - 0.5), -radius - 0.3, 0.0]) if where == 1 else torch.tensor([0.0, -50.0, 0.0]))
        body = (self.sphere_v * radius + centre).expand(n + 1, -1, -1).clone()
        name = f"sheet{W}x{H}m{mode}"
        assert (W, H) != (21, 21)
        if LOG:
            with open(LOG, "a") as fh:
                fh.write(json.dumps({"W": W, "H": H, "spacing": s, "pins": mode, "steps": n, "body": where}) + "\n")
        return Sequence(rest, faces, initial, body, self.sphere_f, pinned, pins, dt, name)
