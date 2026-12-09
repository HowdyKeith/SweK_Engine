# tools/ship/nedoTrainCpu.py -- H99. Run by hand, here, once; no gate and no rig step runs it.
#
#   python -I tools/ship/nedoTrainCpu.py <nedo-repo at 5f9e94f> <out-dir> [steps=20000]
#
# Runs NeDO's own trainer (nedo.train.train, github.com/zhojyu/nedo, Apache-2.0) UNEDITED on the CPU, on procedural
# sheets (nedoSheets.py). What it patches, and nothing else (brain/HEAD_TO_HEAD.md, H99 section 2):
#   (1) the device is the CPU; (2) Warp launches go to the CPU; (3) the fused Triton network kernel is off;
#   (4) the self-contact detector returns no pairs, and cloth_contact_prob is 0; (5) AdamW is neither fused nor
#   capturable; (6) torch.compile is off (TORCHDYNAMO_DISABLE), so Muon and the network run eagerly;
#   (7) the dataset is nedoSheets.SheetDataset.
# The schedule is NeDO's train.yaml with every step-indexed number scaled by steps/500000. It resumes from
# <out-dir>/checkpoint.pt when one exists. Every sampled sheet is logged to <out-dir>/sheets.jsonl.
import sys, os, math, types, json, time
NEDO = sys.argv[1]; OUT = sys.argv[2]; STEPS = int(sys.argv[3]) if len(sys.argv) > 3 else 20000
sys.path.insert(0, NEDO)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault("TORCHDYNAMO_DISABLE", "1")

def stub_triton():
    t = types.ModuleType("triton"); t.jit = lambda f=None, **k: (f if f else (lambda g: g))
    tl = types.ModuleType("triton.language"); tl.constexpr = lambda x=None: x
    for name in ["extra", "extra.cuda", "extra.cuda.libdevice"]:
        sys.modules["triton.language." + name] = types.ModuleType("triton.language." + name)
    sys.modules["triton.language.extra"].cuda = sys.modules["triton.language.extra.cuda"]
    sys.modules["triton.language.extra.cuda"].libdevice = sys.modules["triton.language.extra.cuda.libdevice"]
    tl.extra = sys.modules["triton.language.extra"]; t.language = tl
    sys.modules["triton"] = t; sys.modules["triton.language"] = tl
stub_triton()
import torch, warp as wp
wp.config.quiet = True
from dataclasses import replace
import nedo.config as nc
cpu = lambda: torch.device("cpu")
nc.resolve_device = cpu
from nedo import warp_utils as wu
from nedo.nn.fused import FusedOptimizer
FusedOptimizer.supports = staticmethod(lambda *a, **k: False)
def launch(self, kernel, count, inputs, *, device=None):
    wp.launch(kernel, count, inputs=[wu._to_warp_arg(v) for v in inputs], device="cpu")
wu.KernelLauncher.launch = launch
from nedo.solver.solver import Solver
from nedo.state import ContactSnapshot
Solver.detect = lambda self, ref: ContactSnapshot(ref.detach().contiguous().clone(), self._empty_pairs)
import nedo.train.batch as B
_orig_prepare = B.prepare_batch
B.detect_batch = lambda detectors, positions, radius: [d._h99_empty for d in detectors]
import nedo.train.runner as R, nedo.train.pool as P
R.resolve_device = cpu
import nedoSheets
nedoSheets.LOG = os.path.join(OUT, "sheets.jsonl")
os.makedirs(OUT, exist_ok=True)
from nedoSheets import SheetDataset
P.GarmentDataset = SheetDataset
_orig_build = P.EpisodePool.build_episode
def build_episode(self, *a, **k):
    ep = _orig_build(self, *a, **k)
    ep.solver.detector._h99_empty = ep.solver._empty_pairs
    return ep
P.EpisodePool.build_episode = build_episode
_orig_opts = R.build_optimizers
def build_optimizers(network, config):
    real = torch.optim.AdamW
    torch.optim.AdamW = lambda params, **k: real(params, **{**k, "fused": False, "capturable": False})
    try: return _orig_opts(network, config)
    finally: torch.optim.AdamW = real
R.build_optimizers = build_optimizers
from nedo.train.config import load_train_config
for k in [k for k in sys.modules if k == 'triton' or k.startswith('triton.')]: del sys.modules[k]
cfg = load_train_config(os.path.join(NEDO, "train.yaml"))
k = STEPS / 500000
T = cfg.train
assert T.steps == 500000 and T.horizon_unlock_steps == 5000 and T.contact_ramp_steps == 100000
sched = [dict(n, step=int(round(n["step"] * k))) for n in T.lr_schedule]
cfg = replace(cfg, train=replace(T, steps=STEPS, cloth_contact_prob=0.0, lr_schedule=sched,
                                 horizon_unlock_steps=int(round(T.horizon_unlock_steps * k)),
                                 contact_ramp_steps=int(round(T.contact_ramp_steps * k)),
                                 log_every=100, save_every=max(1, int(round(50000 * k))),
                                 pool_size=int(os.environ.get("H99_POOL", T.pool_size)),
                                 batch_size=int(os.environ.get("H99_BATCH", T.batch_size))))
print(json.dumps({"event": "schedule", "scale": k, "train": cfg.train.__dict__ if hasattr(cfg.train, "__dict__") else str(cfg.train)}, default=str), flush=True)
t0 = time.time()
resume = os.path.join(OUT, "checkpoint.pt")
R.train(cfg, OUT, resume=resume if os.path.exists(resume) else None, steps=STEPS)
print("seconds", time.time() - t0)
