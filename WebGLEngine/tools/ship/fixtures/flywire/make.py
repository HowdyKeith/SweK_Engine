# Writes the SYNTHETIC parquet and csv fixtures for brain/flywireData-selfcheck.mjs, in the layout of Shiu et al. 2024's
# Connectivity_783.parquet / Completeness_783.csv. Random numbers, fake ids: no connectome data. Run with pyarrow + pandas:
#   python tools/ship/fixtures/flywire/make.py tools/ship/fixtures/flywire
import sys, numpy as np, pandas as pd, pyarrow as pa, pyarrow.parquet as pq
out = sys.argv[1]; rng = np.random.default_rng(20261217)
n, E = 200, 3000
ids = 720575940600000000 + np.arange(n, dtype=np.int64) * 7919        # fake root ids, above 2^53 like the real ones
pre = rng.integers(0, n, E); post = (pre + 1 + rng.integers(0, n - 1, E)) % n
cnt = rng.integers(1, 30, E); exc = np.where(rng.random(n) < 0.7, 1, -1)[pre]
df = pd.DataFrame({"Presynaptic_ID": ids[pre], "Postsynaptic_ID": ids[post], "Presynaptic_Index": pre.astype(np.int64), "Postsynaptic_Index": post.astype(np.int64),
                   "Connectivity": cnt.astype(np.int64), "Excitatory": exc.astype(np.int64), "Excitatory x Connectivity": (cnt * exc).astype(np.int64)})
pq.write_table(pa.Table.from_pandas(df, preserve_index=False), f"{out}/conn-snappy.parquet", compression="snappy", row_group_size=700)
d32 = df.astype({c: np.int32 for c in ["Presynaptic_Index", "Postsynaptic_Index", "Excitatory x Connectivity"]})
pq.write_table(pa.Table.from_pandas(d32, preserve_index=False), f"{out}/conn-gzip.parquet", compression="gzip", row_group_size=1000)
bad = df.astype({"Excitatory x Connectivity": np.float64}); bad.loc[5, "Excitatory x Connectivity"] = 2.5
pq.write_table(pa.Table.from_pandas(bad, preserve_index=False), f"{out}/conn-fraction.parquet", compression="snappy")
pq.write_table(pa.Table.from_pandas(df, preserve_index=True), f"{out}/conn-brotli.parquet", compression="brotli", row_group_size=900)   # as Shiu wrote theirs: brotli, the pandas index kept
pq.write_table(pa.Table.from_pandas(df.drop(columns=["Postsynaptic_Index"]), preserve_index=False), f"{out}/conn-missing.parquet", compression="snappy")
pd.DataFrame({"Completed": [True] * n}, index=pd.Index(ids, name="")).to_csv(f"{out}/completeness.csv")
np.savetxt(f"{out}/expected.csv", np.stack([pre, post, cnt * exc], 1), fmt="%d", delimiter=",")
