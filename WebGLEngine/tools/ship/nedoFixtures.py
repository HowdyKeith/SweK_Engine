# tools/ship/nedoFixtures.py -- H96/H97. Run ONCE, by hand, on the CPU; no gate and no rig step runs it.
#
#   python -I tools/ship/nedoFixtures.py <nedo-repo> <checkpoint.pt> <out.json>
#   python -I tools/ship/nedoFixtures.py --self-contact <nedo-repo> tools/ship/nedo-contact-fixtures.json   (H106)
#   python -I tools/ship/nedoFixtures.py --self-contact-solver <nedo-repo> <checkpoint.pt> tools/ship/nedo-contact-solver-fixtures.json   (H107)
#
# Runs NeDO's own code (github.com/zhojyu/nedo, commit 5f9e94f, Apache-2.0) on small inputs and writes what it
# returns, so the JavaScript ports can be held to it:
#   energy   -- NeDO's Energy (Warp kernels, float32, CPU): its mesh precompute, the eight terms, its gradient.
#   network  -- NeDO's LearnedOptimizer.forward in float64 (the module cast to double) and in float32.
#   solver   -- NeDO's Solver.step, three steps of five iterations, float32, CPU.
# Three things are switched off to run it on a CPU, and the port claims none of them:
#   (1) Warp launches go straight to the CPU device (NeDO's launcher asks for a CUDA stream);
#   (2) the fused Triton network kernel is not used (FusedOptimizer.supports -> False); the plain module is;
#   (3) the self-contact detector returns no pairs (it is Triton too) -- self-contact is not ported, so the solver
#       fixtures are exactly the no-pairs path the port implements; DAT still truncates and refreshes.
# And one thing in the float64 network run only: (4) MeshGraph.neighbor_mean casts its input to float32 (a no-op in
# NeDO's own float32 use); the float64 run leaves the cast out, so that reference is float64 throughout. The float32
# run keeps NeDO's code as it is.
import json, math, sys, types


def stub_triton():
    t = types.ModuleType("triton")
    t.jit = lambda f=None, **k: (f if f else (lambda g: g))
    tl = types.ModuleType("triton.language")
    tl.constexpr = lambda x=None: x
    for name in ["extra", "extra.cuda", "extra.cuda.libdevice"]:
        sys.modules["triton.language." + name] = types.ModuleType("triton.language." + name)
    sys.modules["triton.language.extra"].cuda = sys.modules["triton.language.extra.cuda"]
    sys.modules["triton.language.extra.cuda"].libdevice = sys.modules["triton.language.extra.cuda.libdevice"]
    tl.extra = sys.modules["triton.language.extra"]
    t.language = tl
    sys.modules["triton"] = t
    sys.modules["triton.language"] = tl


def run_on_cpu():
    import warp as wp
    from nedo import warp_utils as wu
    from nedo.nn.fused import FusedOptimizer
    from nedo.solver.solver import Solver
    from nedo.state import ContactSnapshot

    def launch(self, kernel, count, inputs, *, device=None):
        wp.launch(kernel, count, inputs=[wu._to_warp_arg(v) for v in inputs], device="cpu")
    wu.KernelLauncher.launch = launch
    FusedOptimizer.supports = staticmethod(lambda net: False)
    Solver.detect = lambda self, ref: ContactSnapshot(ref.detach().contiguous().clone(), self._empty_pairs)


def grid(W, H, s, dtype):
    import torch
    rest = torch.zeros(W * H, 3, dtype=dtype)
    for r in range(H):
        for c in range(W):
            rest[r * W + c] = torch.tensor([c * s, 0.0, r * s], dtype=dtype)
    faces = []
    for r in range(H - 1):
        for c in range(W - 1):
            a = r * W + c
            faces += [[a, a + 1, a + W], [a + 1, a + W + 1, a + W]]
    return rest, torch.tensor(faces, dtype=torch.long)


def flat(t):
    return [float(v) for v in t.detach().reshape(-1).tolist()]


def energy_fixtures(torch):
    from nedo.model import ModelBuilder
    from nedo.energy import Energy
    from nedo.config import SolverConfig
    from nedo.state import ContactPlanes
    g = torch.Generator().manual_seed(9601)
    out = []
    cases = ["perturbed", "degenerate", "contact"]
    for case in cases:
        W, H = (4, 4) if case != "contact" else (5, 4)
        rest, faces = grid(W, H, 0.025, torch.float32)
        pinned = torch.zeros(W * H, dtype=torch.bool)
        pinned[0] = True
        x = rest + 0.003 * torch.randn(rest.shape, generator=g)
        inertial = rest + 0.002 * torch.randn(rest.shape, generator=g)
        current = rest.clone()
        planes = None
        if case == "degenerate":
            x[5] = x[6]                          # two triangles collapse: J = 0 and a hinge below 1e-6
        if case == "contact":
            x[:, 1] = -0.001 + 0.004 * torch.rand(W * H, generator=g)
            slip = torch.randn(W * H, 3, generator=g)
            slip = slip / slip.norm(dim=1, keepdim=True) * (1.0e-4 * torch.rand(W * H, 1, generator=g))
            current = x - slip
            pts = x.clone()
            pts[:, 1] = 0.0
            nrm = torch.zeros(W * H, 3)
            nrm[:, 1] = 1.0
            planes = ContactPlanes(pts[:, None].contiguous(), torch.zeros(W * H, 1, 3), nrm[:, None].contiguous())
        model = ModelBuilder(rest, faces, pinned=pinned).build()
        energy = Energy(model, SolverConfig(cuda_graph=False))
        total, terms = energy.evaluate(x, inertial, current, planes, cloth_pairs=None)
        grad = energy.gradient(x, inertial, current, planes, cloth_pairs=None)
        out.append({
            "case": case, "W": W, "H": H,
            "rest": flat(rest), "faces": [int(v) for v in faces.reshape(-1).tolist()],
            "pinned": [int(v) for v in pinned.tolist()],
            "x": flat(x), "inertial": flat(inertial), "current": flat(current),
            "planes": None if planes is None else {
                "points": flat(planes.collision_points), "normals": flat(planes.collision_normals),
                "displacement": flat(planes.collision_displacement)},
            "edges": [int(v) for v in model.edges.reshape(-1).tolist()],
            "hinges": [int(v) for v in model.bending_indices.reshape(-1).tolist()],
            "dmInv": flat(model.dm_inverse), "area": flat(model.face_area),
            "mass": flat(model.vertex_mass), "bendingWeight": flat(model.bending_weight),
            "total": float(total), "terms": {k: float(v) for k, v in terms.items()},
            "grad": flat(grad),
        })
    return out


def network_fixtures(torch, network_cls, weights):
    from nedo.nn.network import MeshGraph
    from nedo.state import History
    g = torch.Generator().manual_seed(9701)
    out = []
    for case, (W, H, pins, zero_grad, fresh) in {
        "pinned-fresh": (4, 4, [0, 3], False, True),
        "free-history": (6, 5, [], False, False),
        "zero-gradient": (3, 3, [4], True, False),
    }.items():
        rest, faces = grid(W, H, 0.025, torch.float32)
        from nedo.collision.topology import mesh_topology
        edges = mesh_topology(faces)[0]
        n = W * H
        loops = torch.arange(n).expand(2, -1)
        graph_edges = torch.cat((edges.T, edges.T.flip(0), loops), dim=1)
        pinned = torch.zeros(n, dtype=torch.bool)
        pinned[pins] = True
        gradient = torch.zeros(1, n, 3) if zero_grad else 1e-3 * torch.randn(1, n, 3, generator=g)
        if fresh:
            last_g, last_u = torch.zeros(1, n, 3), torch.zeros(1, n, 3)
            log_scale = torch.full((1, 1, 3), math.log(1e-4))
        else:
            last_g = 1e-3 * torch.randn(1, n, 3, generator=g)
            last_u = 1e-4 * torch.randn(1, n, 3, generator=g)
            log_scale = math.log(1e-3) + 0.5 * torch.randn(1, 1, 3, generator=g)
        record = {"case": case, "n": n, "edges": [int(v) for v in edges.reshape(-1).tolist()],
                  "pinned": [int(v) for v in pinned.tolist()], "gradient": flat(gradient),
                  "lastGradient": flat(last_g), "lastUpdate": flat(last_u), "logScale": flat(log_scale)}
        for label, dtype in (("f64", torch.float64), ("f32", torch.float32)):
            original = MeshGraph.neighbor_mean
            if dtype == torch.float64:
                MeshGraph.neighbor_mean = lambda self, values: torch.nn.functional.embedding_bag(
                    self.neighbors, values.flatten(1), self.row_ptr,
                    mode="mean", include_last_offset=True).reshape_as(values)
            net = network_cls()
            net.load_state_dict(weights)
            net = net.to(dtype).eval()
            graph = MeshGraph.build(graph_edges, n)
            with torch.no_grad():
                update, history = net(gradient=gradient.to(dtype),
                                      history=History(last_g.to(dtype), last_u.to(dtype), log_scale.to(dtype)),
                                      pinned=pinned, graph=graph)
            MeshGraph.neighbor_mean = original
            record[label] = {"update": flat(update), "logScale": flat(history.log_scale),
                             "rawGradient": flat(history.last_gradient)}
        out.append(record)
    return out


def solver_fixtures(torch, network_cls, weights):
    from nedo.model import ModelBuilder
    from nedo.config import SolverConfig, PhysicsConfig
    from nedo.solver.solver import Solver
    from nedo.state import State, Control
    out = []
    for case in ("hang", "twist", "fast"):
        W = H = 5
        rest, faces = grid(W, H, 0.025, torch.float32)
        n = W * H
        pinned = torch.zeros(n, dtype=torch.bool)
        if case == "twist":
            for r in range(H):
                pinned[r * W] = True
                pinned[r * W + W - 1] = True
            physics = PhysicsConfig(gravity=0.0)
        else:
            pinned[0] = True
            pinned[W - 1] = True
            physics = PhysicsConfig()
        model = ModelBuilder(rest, faces, pinned=pinned).build(config=physics)
        net = network_cls()
        net.load_state_dict(weights)
        net.eval()
        config = SolverConfig(cuda_graph=False, dat=True, reuse_contacts=True, iterations=5)
        solver = Solver(model, net, torch.empty(0, 3, dtype=torch.long), config=config)
        trace = []
        plain_iterate, plain_update = solver.iterate, solver.network_update

        def network_update(inputs):
            update, history = plain_update(inputs)
            trace[-1]["update"] = flat(update)
            trace[-1]["newLogScale"] = flat(history.log_scale)
            return update, history

        def iterate(state, control, **kw):
            # Every iteration's inputs as NeDO holds them, so the port can be run from NeDO's own state.
            trace.append({"candidate": flat(state.candidate), "inertial": flat(state.inertial),
                          "positions": flat(state.positions), "reference": flat(state.collision_snapshot.reference),
                          "lastGradient": flat(state.history.last_gradient), "lastUpdate": flat(state.history.last_update),
                          "logScale": flat(state.history.log_scale),
                          "grad": flat(solver.energy.gradient(state.candidate, state.inertial, state.positions, None,
                                                              cloth_pairs=state.collision_snapshot.contacts))})
            result = plain_iterate(state, control, **kw)
            trace[-1]["proposal"] = flat(result.positions)
            return result
        solver.iterate, solver.network_update = iterate, network_update
        velocity = torch.zeros_like(rest)
        if case == "fast":
            velocity[:, 1] = -3.0
        state = State(rest.clone(), velocity)
        pin_ids = pinned.nonzero().flatten()
        centre = 0.5 * (H - 1) * 0.025
        steps = []
        for k in range(3):
            targets = rest[pin_ids].clone()
            if case == "twist":
                t = (k + 1) * physics.dt
                for row, vid in enumerate(pin_ids.tolist()):
                    side = 1.0 if (vid % W) == W - 1 else -1.0
                    angle = side * (math.pi / 3) * t
                    y, z = 0.0, float(rest[vid, 2]) - centre
                    targets[row, 1] = y * math.cos(angle) - z * math.sin(angle)
                    targets[row, 2] = centre + y * math.sin(angle) + z * math.cos(angle)
            solver.step(state, Control(None, None, pin_targets=targets), compute_energy=False)
            steps.append({"targets": flat(targets), "positions": flat(state.positions),
                          "velocity": flat(state.velocity), "logScale": flat(state.history.log_scale),
                          "reference": flat(state.collision_snapshot.reference)})
        out.append({"case": case, "W": W, "H": H, "rest": flat(rest),
                    "faces": [int(v) for v in faces.reshape(-1).tolist()],
                    "pinned": [int(v) for v in pinned.tolist()], "gravity": physics.gravity,
                    "velocity": flat(velocity), "steps": steps, "trace": trace})
    return out


def contact_fixtures(torch):
    """H106: NeDO's self-contact, on the CPU. NeDO's detector is Triton (GPU only), so the pairs handed to NeDO's
    Warp energy are EVERY vertex-triangle pair (vertex not on the face) and EVERY unordered edge-edge pair (no shared
    vertex) that NeDO's own filter keys (model.vertex_triangle_filter / edge_edge_filter, from topology.py) keep. The
    energy kernels cull at the contact radius themselves, so the energy equals what any detector that misses no pair
    within the 0.02 m query radius would give. The filter keys are written out too, so the port's filter is compared
    with NeDO's directly."""
    from nedo.model import ModelBuilder
    from nedo.energy import Energy
    from nedo.config import SolverConfig
    from nedo.state import ContactPairs
    g = torch.Generator().manual_seed(10601)
    s = 0.025
    out = []
    for case in ["folded", "crossed", "clear"]:
        if case in ("folded", "clear"):
            W, H = 9, 9
            rest, faces = grid(W, H, s, torch.float32)
            gap = 0.0015 if case == "folded" else 0.005
            x = rest.clone()
            for r in range(5, H):
                for c in range(W):
                    x[r * W + c] = torch.tensor([c * s, gap, (8 - r) * s])
            x = x + 0.0003 * torch.randn(x.shape, generator=g)
        else:
            W, H = 5, 5
            ra, fa = grid(W, H, s, torch.float32)
            rb = ra.clone()
            ang = 0.6
            cx = cz = 2 * s
            for i in range(len(rb)):
                px, pz = float(ra[i, 0]) - cx, float(ra[i, 2]) - cz
                rb[i] = torch.tensor([cx + px * torch.cos(torch.tensor(ang)) - pz * torch.sin(torch.tensor(ang)), 0.001,
                                      cz + px * torch.sin(torch.tensor(ang)) + pz * torch.cos(torch.tensor(ang))])
            rest = torch.cat([ra, ra + torch.tensor([0.0, 0.0, 0.2])])
            faces = torch.cat([fa, fa + len(ra)])
            x = torch.cat([ra, rb]) + 0.0002 * torch.randn(2 * len(ra), 3, generator=g)
        n = len(rest)
        pinned = torch.zeros(n, dtype=torch.bool)
        slip = torch.randn(n, 3, generator=g)
        slip = slip / slip.norm(dim=1, keepdim=True) * (1.0e-4 * torch.rand(n, 1, generator=g))
        current = x - slip
        inertial = x + 0.0005 * torch.randn(x.shape, generator=g)
        model = ModelBuilder(rest, faces, pinned=pinned).build()
        nf, ne = len(model.faces), len(model.edges)
        vtf = set(int(k) for k in model.vertex_triangle_filter.tolist())
        eef = set(int(k) for k in model.edge_edge_filter.tolist())
        F, E = model.faces.tolist(), model.edges.tolist()
        vt = [(v, f) for v in range(n) for f in range(nf) if v not in F[f] and v * nf + f not in vtf]
        ee = [(a, b) for a in range(ne) for b in range(a + 1, ne)
              if not (set(E[a]) & set(E[b])) and a * ne + b not in eef]
        pairs = ContactPairs(torch.tensor([p[0] for p in vt], dtype=torch.int32), torch.tensor([p[1] for p in vt], dtype=torch.int32),
                             torch.tensor([p[0] for p in ee], dtype=torch.int32), torch.tensor([p[1] for p in ee], dtype=torch.int32))
        energy = Energy(model, SolverConfig(cuda_graph=False))
        # (5) Energy sizes its contact-gradient launch as sm_count * 16 * 256, and a CPU device has sm_count 0, so the
        # pair gradient kernels would launch no threads and the gradient would silently leave self-contact out. The
        # launch is a grid stride: any positive size gives the same sums, so it is set to cover every pair.
        energy.contact_launch_size = max(len(vt), len(ee), 1)
        total, terms = energy.evaluate(x, inertial, current, None, cloth_pairs=pairs)
        grad = energy.gradient(x, inertial, current, None, cloth_pairs=pairs)
        nopairs = energy.gradient(x, inertial, current, None, cloth_pairs=None)
        out.append({
            "case": case, "rest": flat(rest), "faces": [int(v) for v in faces.reshape(-1).tolist()],
            "pinned": [int(v) for v in pinned.tolist()],
            "x": flat(x), "inertial": flat(inertial), "current": flat(current),
            "edges": [int(v) for v in model.edges.reshape(-1).tolist()],
            "vtFilter": sorted(vtf), "eeFilter": sorted(eef), "vtPairs": len(vt), "eePairs": len(ee),
            "total": float(total), "terms": {k: float(v) for k, v in terms.items()},
            "grad": flat(grad), "gradNoPairs": flat(nopairs),
        })
    return out


def contact_solver_fixtures(torch, network_cls, weights, speed=0.5, case="folded-solver"):
    """H107: NeDO's own Solver.step with self-contact, on the CPU: a 7x7 sheet folded at row 3 with its halves 1.5 mm
    apart, the upper half moving down at 0.5 m/s, two corner pins, gravity on; 3 steps of 5 iterations. NeDO's
    detector is Triton, so Solver.detect is replaced by one returning every pair NeDO's own filter keeps (the port's
    comparison uses the same). DAT's launcher sizes from sm_count too; on a CPU its stride falls back to the pair
    count (dat.py: `if max_threads else`), so no change is needed there. Energy's contact-gradient launch is sized
    as in contact_fixtures, (5)."""
    from nedo.model import ModelBuilder
    from nedo.config import SolverConfig, PhysicsConfig
    from nedo.solver.solver import Solver
    from nedo.state import State, Control, ContactSnapshot, ContactPairs
    g = torch.Generator().manual_seed(10701)
    W = H = 7
    s = 0.025
    rest, faces = grid(W, H, s, torch.float32)
    x0 = rest.clone()
    for r in range(4, H):
        for c in range(W):
            x0[r * W + c] = torch.tensor([c * s, 0.0015, (6 - r) * s])
    x0 = x0 + 0.0002 * torch.randn(x0.shape, generator=g)
    n = W * H
    pinned = torch.zeros(n, dtype=torch.bool)
    pinned[0] = True
    pinned[W - 1] = True
    physics = PhysicsConfig()
    model = ModelBuilder(rest, faces, pinned=pinned).build(config=physics)
    nf, ne = len(model.faces), len(model.edges)
    vtf = set(int(k) for k in model.vertex_triangle_filter.tolist())
    eef = set(int(k) for k in model.edge_edge_filter.tolist())
    F, E = model.faces.tolist(), model.edges.tolist()
    vt = [(v, f) for v in range(n) for f in range(nf) if v not in F[f] and v * nf + f not in vtf]
    ee = [(a, b) for a in range(ne) for b in range(a + 1, ne) if not (set(E[a]) & set(E[b])) and a * ne + b not in eef]
    pairs = ContactPairs(torch.tensor([p[0] for p in vt], dtype=torch.int32), torch.tensor([p[1] for p in vt], dtype=torch.int32),
                         torch.tensor([p[0] for p in ee], dtype=torch.int32), torch.tensor([p[1] for p in ee], dtype=torch.int32))
    net = network_cls()
    net.load_state_dict(weights)
    net.eval()
    config = SolverConfig(cuda_graph=False, dat=True, reuse_contacts=True, iterations=5)
    solver = Solver(model, net, torch.empty(0, 3, dtype=torch.long), config=config)
    solver.energy.contact_launch_size = max(len(vt), len(ee), 1)
    solver.detect = lambda ref: ContactSnapshot(ref.detach().contiguous().clone(), pairs)
    trace = []
    plain_iterate, plain_update = solver.iterate, solver.network_update

    def network_update(inputs):
        update, history = plain_update(inputs)
        trace[-1]["update"] = flat(update)
        trace[-1]["newLogScale"] = flat(history.log_scale)
        return update, history

    def iterate(state, control, **kw):
        trace.append({"candidate": flat(state.candidate), "inertial": flat(state.inertial),
                      "positions": flat(state.positions), "reference": flat(state.collision_snapshot.reference),
                      "grad": flat(solver.energy.gradient(state.candidate, state.inertial, state.positions, None,
                                                          cloth_pairs=state.collision_snapshot.contacts))})
        result = plain_iterate(state, control, **kw)
        trace[-1]["proposal"] = flat(result.positions)
        trace[-1]["referenceAfter"] = flat(state.collision_snapshot.reference)
        return result
    solver.iterate, solver.network_update = iterate, network_update
    velocity = torch.zeros_like(rest)
    for r in range(4, H):
        for c in range(W):
            velocity[r * W + c, 1] = -speed
    state = State(x0.clone(), velocity)
    pin_ids = pinned.nonzero().flatten()
    steps = []
    for k in range(3):
        targets = x0[pin_ids].clone()
        solver.step(state, Control(None, None, pin_targets=targets), compute_energy=False)
        steps.append({"targets": flat(targets), "positions": flat(state.positions), "velocity": flat(state.velocity),
                      "reference": flat(state.collision_snapshot.reference)})
    return [{"case": case, "speed": speed, "W": W, "H": H, "rest": flat(rest), "x0": flat(x0),
             "faces": [int(v) for v in faces.reshape(-1).tolist()], "pinned": [int(v) for v in pinned.tolist()],
             "gravity": physics.gravity, "velocity": flat(velocity), "vtPairs": len(vt), "eePairs": len(ee),
             "steps": steps, "trace": trace}]


def dat_fixtures(torch):
    """H107 amendment: NeDO's DAT.project called directly, so the separating planes are exercised whatever the
    solver's network proposes. The 7x7 folded sheet of contact_solver_fixtures (halves 1.5 mm apart); the proposed
    move pushes the upper half down by 4 mm and the lower half up by 1 mm (through each other), plus 0.5 mm of noise.
    Pairs: every pair NeDO's filter keeps."""
    from nedo.model import ModelBuilder
    from nedo.collision.dat import DAT
    from nedo.state import ContactSnapshot, ContactPairs
    g = torch.Generator().manual_seed(10702)
    W = H = 7
    s = 0.025
    rest, faces = grid(W, H, s, torch.float32)
    out = []
    for case, down, up in (("through", 0.004, 0.001), ("graze", 0.0012, 0.0), ("apart", -0.002, 0.0)):
        x0 = rest.clone()
        for r in range(4, H):
            for c in range(W):
                x0[r * W + c] = torch.tensor([c * s, 0.0015, (6 - r) * s])
        x0 = x0 + 0.0002 * torch.randn(x0.shape, generator=g)
        n = W * H
        model = ModelBuilder(rest, faces, pinned=torch.zeros(n, dtype=torch.bool)).build()
        nf, ne = len(model.faces), len(model.edges)
        vtf = set(int(k) for k in model.vertex_triangle_filter.tolist())
        eef = set(int(k) for k in model.edge_edge_filter.tolist())
        F, E = model.faces.tolist(), model.edges.tolist()
        vt = [(v, f) for v in range(n) for f in range(nf) if v not in F[f] and v * nf + f not in vtf]
        ee = [(a, b) for a in range(ne) for b in range(a + 1, ne) if not (set(E[a]) & set(E[b])) and a * ne + b not in eef]
        pairs = ContactPairs(torch.tensor([p[0] for p in vt], dtype=torch.int32), torch.tensor([p[1] for p in vt], dtype=torch.int32),
                             torch.tensor([p[0] for p in ee], dtype=torch.int32), torch.tensor([p[1] for p in ee], dtype=torch.int32))
        move = 0.0005 * torch.randn(x0.shape, generator=g)
        for r in range(H):
            for c in range(W):
                move[r * W + c, 1] += -down if r >= 4 else up
        proposed = x0 + move
        dat = DAT(model)
        proj = dat.project(ContactSnapshot(x0.clone(), pairs), proposed.contiguous(), x0.contiguous())
        out.append({"case": case, "rest": flat(rest), "faces": [int(v) for v in faces.reshape(-1).tolist()],
                    "x0": flat(x0), "proposed": flat(proposed), "projected": flat(proj.positions),
                    "fractions": flat(dat._fractions), "refresh": int(proj.needs_refresh[0])})
    return out


def contact_solver_main(repo, checkpoint, target):
    sys.path.insert(0, repo)
    stub_triton()
    import torch
    run_on_cpu()
    from nedo.config import load_checkpoint, inference_weights
    from nedo.nn.network import LearnedOptimizer
    torch.manual_seed(0)
    weights = inference_weights(load_checkpoint(checkpoint))["network"]
    doc = {"about": "Made once by tools/ship/nedoFixtures.py --self-contact-solver from NeDO's own code (github.com/zhojyu/nedo, "
                    "commit 5f9e94f, Apache-2.0) on the CPU; see contact_solver_fixtures for the detector stand-in.",
           "torch": torch.__version__,
           "solver": contact_solver_fixtures(torch, LearnedOptimizer, weights) +
                     contact_solver_fixtures(torch, LearnedOptimizer, weights, speed=3.0, case="folded-fast"),
           "dat": dat_fixtures(torch)}
    with open(target, "w") as handle:
        json.dump(doc, handle, separators=(",", ":"))
        handle.write("\n")
    for c in doc["solver"]:
        print("solver", c["case"], c["vtPairs"], c["eePairs"], len(c["trace"]))
    for d in doc["dat"]:
        print("dat", d["case"], "cut", sum(1 for f in d["fractions"] if f < 1), "min", min(d["fractions"]), "refresh", d["refresh"])


def contact_main(repo, target):
    sys.path.insert(0, repo)
    stub_triton()
    import torch
    run_on_cpu()
    doc = {"about": "Made once by tools/ship/nedoFixtures.py --self-contact from NeDO's own code (github.com/zhojyu/nedo, "
                    "commit 5f9e94f, Apache-2.0) on the CPU. NeDO's Triton detector cannot run on a CPU: the pairs are every "
                    "pair NeDO's own filter keeps (see contact_fixtures); the energy and gradient are NeDO's Warp kernels, with the "
                    "contact-gradient launch sized to cover every pair (a CPU has no SMs; see (5) in contact_fixtures).",
           "torch": torch.__version__, "contact": contact_fixtures(torch)}
    with open(target, "w") as handle:
        json.dump(doc, handle, separators=(",", ":"))
        handle.write("\n")
    print("contact", [(c["case"], c["vtPairs"], c["eePairs"], c["terms"]["cloth_contact"], c["terms"]["cloth_friction"]) for c in doc["contact"]])


def main(repo, checkpoint, target):
    sys.path.insert(0, repo)
    stub_triton()
    import torch
    import nedo
    run_on_cpu()
    from nedo.config import load_checkpoint, inference_weights
    from nedo.nn.network import LearnedOptimizer
    torch.manual_seed(0)
    weights = inference_weights(load_checkpoint(checkpoint))["network"]
    doc = {
        "about": "Made once by tools/ship/nedoFixtures.py from NeDO's own code (github.com/zhojyu/nedo, "
                 "commit 5f9e94f, Apache-2.0) on the CPU; see that file for the three things switched off.",
        "torch": torch.__version__,
        "energy": energy_fixtures(torch),
        "network": network_fixtures(torch, LearnedOptimizer, weights),
        "solver": solver_fixtures(torch, LearnedOptimizer, weights),
    }
    with open(target, "w") as handle:
        json.dump(doc, handle, separators=(",", ":"))
        handle.write("\n")
    print("energy", len(doc["energy"]), "network", len(doc["network"]), "solver", len(doc["solver"]))


if __name__ == "__main__":
    if sys.argv[1] == "--self-contact-solver":
        contact_solver_main(*sys.argv[2:5])
    elif sys.argv[1] == "--self-contact":
        contact_main(*sys.argv[2:4])
    else:
        main(*sys.argv[1:4])
