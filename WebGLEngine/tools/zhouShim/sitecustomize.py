# WebGLEngine/tools/zhouShim/sitecustomize.py -- numpy compatibility shim for running the python-3.7-era stimulus code of ClarkLabCode/LoomDetectionANN on numpy 2. Loaded in EVERY python process (also the joblib workers) when PYTHONPATH includes this folder.
# It restores np.int and np.float as aliases of int and float, and makes np.save retry a ragged list as an object array (numpy 1.24 and later refuse it). Nothing else is changed.
import numpy as np
np.int, np.float = int, float
_save = np.save
def _save_obj(file, arr, *args, **kw):
    try: return _save(file, arr, *args, **kw)
    except ValueError:
        o = np.empty(len(arr), dtype=object)
        for i, v in enumerate(arr): o[i] = v
        return _save(file, o, *args, allow_pickle=True, **kw)
np.save = _save_obj
