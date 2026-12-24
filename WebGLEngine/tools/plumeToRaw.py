#!/usr/bin/env python3
# WebGLEngine/tools/plumeToRaw.py -- stage 11a's reader of the measured plume (brain/FLY_DAY_DEMO_WIP.md 19.2, as 19.8 amends it). Run it with python3 -I:
#   python3 -I tools/plumeToRaw.py <the HDF5 file> <a new, empty directory>
# It opens the file (data only: h5py reads it, nothing in it is run) and accepts it only if it holds one of these two datasets, and only one, in its own layout:
#   /dataset_1   the code's (19.2): MATLAB's [406 216 3600], which h5py shows as (3600, 216, 406): frames, columns, rows;
#   /dataset2    the deposit's (19.8): h5py's (3600, 406, 216): frames, rows, columns. Each frame's rows and columns are swapped on the way out.
# It also needs a float32 or float64 type and no infinite value. It writes:
#   plume.raw    the values in the code's h5py order ([t][x][y], y fastest), little-endian, of the stored width;
#   header.json  the source's name, size and sha256, the dataset, its stored shape and type, whether its frames were swapped, the raw file's shape, size and sha256, and the h5py and HDF5 versions.
# It prints only those, and the names, shapes and types of the file's top-level datasets: nothing about the values (19.3 reports them from the run file).
# --shape T,X,Y (the gate's small test files only) takes another shape, in the code's order (frames, columns, rows), and the header says so. tools/flyPlumeRun.mjs's registered run refuses any header
# without the code's extents, and any but the deposit's file read as 19.8 reads it.
import hashlib, json, os, sys

import h5py
import numpy as np

SHAPE, FRAMES_AT_ONCE = (3600, 216, 406), 100
LAYOUTS = {"/dataset_1": False, "/dataset2": True}   # dataset: whether it stores rows before columns, and so whether each frame is swapped


def stop(msg):
    print(f"STOP: {msg}", flush=True)
    sys.exit(2)


def main():
    args, shape = sys.argv[1:], SHAPE
    if len(args) == 4 and args[0] == "--shape":
        try:
            shape = tuple(int(v) for v in args[1].split(","))
        except ValueError:
            stop("--shape takes T,X,Y")
        if len(shape) != 3 or min(shape) < 1:
            stop("--shape takes T,X,Y")
        args = args[2:]
    if len(args) != 2:
        stop("usage: python3 -I tools/plumeToRaw.py [--shape T,X,Y] <file.hdf5> <new empty dir>")
    src, out = args
    if os.path.exists(out) and os.listdir(out):
        stop(f"{out} is not empty")
    os.makedirs(out, exist_ok=True)
    h = hashlib.sha256()
    with open(src, "rb") as f:
        for block in iter(lambda: f.read(1 << 24), b""):
            h.update(block)
    src_sha, src_bytes = h.hexdigest(), os.path.getsize(src)
    print(f"source {os.path.basename(src)}: {src_bytes} bytes, sha256 {src_sha}", flush=True)
    with h5py.File(src, "r") as f:
        for name in f.keys():
            obj = f[name]
            print(f"  /{name}: " + (f"dataset {obj.shape} {obj.dtype}" if isinstance(obj, h5py.Dataset) else type(obj).__name__), flush=True)
        found = [d for d in LAYOUTS if d in f and isinstance(f[d], h5py.Dataset)]
        if len(found) == 0:
            stop("no dataset " + " or ".join(LAYOUTS))
        if len(found) > 1:
            stop("both " + " and ".join(LAYOUTS) + ": only one can be the plume")
        dataset, swap = found[0], LAYOUTS[found[0]]
        ds = f[dataset]
        stored = (shape[0], shape[2], shape[1]) if swap else shape
        if tuple(ds.shape) != stored:
            stop(f"{dataset} is {tuple(ds.shape)}, not {stored}")
        if ds.dtype.kind != "f" or ds.dtype.itemsize not in (4, 8):
            stop(f"{dataset} is {ds.dtype}, not float32 or float64")
        width = ds.dtype.itemsize
        le = np.dtype("<f4" if width == 4 else "<f8")
        raw_path, rh, infinite = os.path.join(out, "plume.raw"), hashlib.sha256(), 0
        with open(raw_path, "wb") as w:
            for t0 in range(0, shape[0], FRAMES_AT_ONCE):
                block = ds[t0:t0 + FRAMES_AT_ONCE]
                if swap:
                    block = block.transpose(0, 2, 1)
                block = np.ascontiguousarray(block, dtype=le)
                infinite += int(np.isinf(block).sum())
                b = block.tobytes()
                rh.update(b)
                w.write(b)
        if infinite:
            os.remove(raw_path)
            stop(f"{dataset} holds {infinite} infinite values")
        header = {
            "note": "brain/FLY_DAY_DEMO_WIP.md 19.2 and 19.8: the measured plume, as tools/plumeToRaw.py wrote it",
            "source": os.path.basename(src), "sourceBytes": src_bytes, "sourceSha256": src_sha,
            "dataset": dataset, "storedShape": list(stored), "swapped": swap,
            "shape": list(shape), **({} if shape == SHAPE else {"testShape": True}), "dtype": "float32" if width == 4 else "float64", "storedDtype": str(ds.dtype),
            "order": "the code's h5py order [t][x][y], y fastest, little-endian", "raw": "plume.raw", "rawBytes": os.path.getsize(raw_path), "rawSha256": rh.hexdigest(),
            "h5py": h5py.__version__, "hdf5": h5py.version.hdf5_version,
        }
    with open(os.path.join(out, "header.json"), "w") as w:
        json.dump(header, w, indent=1)
        w.write("\n")
    print(json.dumps(header, indent=1), flush=True)


main()
