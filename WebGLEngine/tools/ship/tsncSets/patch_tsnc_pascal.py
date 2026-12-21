import sys
p = sys.argv[1]
s = open(p, encoding="utf-8", newline="").read()
nl = "\r\n" if "\r\n" in s else "\n"
a = "#if D3D12_SDK_VERSION < 620"
n_if = s.count(a)
s = s.replace(a, "#if 1")
old = "d3dReturnCode = context->device->CreateCommittedResource(&cpuHeapProperties, D3D12_HEAP_FLAG_NONE, &bufferDescription, D3D12_RESOURCE_STATE_COMMON, NULL, IID_PPV_ARGS(outUploadResource));"
new = "D3D12_RESOURCE_DESC uploadDescription = bufferDescription; uploadDescription.Flags = D3D12_RESOURCE_FLAG_NONE;" + nl + "    d3dReturnCode = context->device->CreateCommittedResource(&cpuHeapProperties, D3D12_HEAP_FLAG_NONE, &uploadDescription, D3D12_RESOURCE_STATE_COMMON, NULL, IID_PPV_ARGS(outUploadResource));"
c = s.count(old)
if c == 0 and "uploadDescription" in s: c = 1
if c != 1:
    print("expected exactly one upload CreateCommittedResource line, found", c); sys.exit(1)
if "uploadDescription" not in s: s = s.replace(old, new)
open(p, "w", encoding="utf-8", newline="").write(s)
print("ok: '#if D3D12_SDK_VERSION < 620' replaced", n_if, "times; upload description patched")
