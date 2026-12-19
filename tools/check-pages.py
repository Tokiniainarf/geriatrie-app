"""Reproduce the Pages build without giving Jekyll any private assets.
Use a placeholder at every excluded path, then require an exact byte-for-byte result.
Usage: python3 tools/check-pages.py [output directory outside the git checkout]
"""
import io, json, os, pathlib, subprocess, sys, tarfile
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[1])
def out(*argv,**kwargs): return subprocess.check_output(argv,**kwargs)
subprocess.run(['node','tools/prepare-pages.cjs','--check'],check=True)
cfg=json.loads(out('node','-p','JSON.stringify(require("./tools/prepare-pages.cjs"))'))
files=out('git','ls-files','--cached','--others','--exclude-standard','-z').decode().strip('\0').split('\0')
allow=set(cfg['allow'])|{'_config.yml'}
manifest={f:Path(f).read_bytes() for f in cfg['staticFiles']}
for key,name in cfg['routes'].items():
    data=Path('diffusion/evc-pub-'+key+Path(name).suffix).read_bytes()
    manifest[name]=data.split(b'---\n',2)[-1]
sentinel=b'REFUSE_EXCLUDED_DATA'
payload=io.BytesIO()
with tarfile.open(fileobj=payload,mode='w') as stream:
    for name in sorted(set(files)|{'images/illustration.png','audio/test.mp3','assets/annales/test.pdf','next.js','neurogarde/forbidden.js','diffusion/new.html','neurogarde/src/private.dat'}):
        assert not name.startswith('/') and '..' not in Path(name).parts
        data=Path(name).read_bytes() if name in allow else sentinel
        entry=tarfile.TarInfo(name)
        entry.size=len(data)
        stream.addfile(entry,io.BytesIO(data))
image='ghcr.io/actions/jekyll-build-pages:v1.0.13'
remote='mkdir -p /tmp/work && tar -C /tmp/work -xf - && cd /usr/local/bundle && bin/github-pages build --source /tmp/work --destination /tmp/out >&2 && tar -C /tmp/out -cf - .'
result=out('docker','run','--rm','--network=none','-i','--entrypoint','sh','-e','PAGES_REPO_NWO=Tokiniainarf/geriatrie-app','-e','JEKYLL_ENV=production',image,'-c',remote,input=payload.getvalue())
compiled={}
with tarfile.open(fileobj=io.BytesIO(result)) as stream:
    for f in stream:
        if f.isdir():continue
        assert f.isfile()
        name=f.name.removeprefix('./')
        data=stream.extractfile(f).read()
        if sentinel in data: raise RuntimeError('Excluded file published '+name)
        compiled[name]=data
for f in sorted(set(compiled)^set(manifest)): print(('Unexpected ' if f in compiled else 'Missing ')+f)
for f in set(compiled)&set(manifest):
    if compiled[f]!=manifest[f]:
        a,b=compiled[f],manifest[f]
        first=next((i for i,(x,y) in enumerate(zip(a,b)) if x!=y),min(len(a),len(b)))
        print('Mismatch',f,len(a),len(b),a[first:first+110],b[first:first+110])
if compiled!=manifest:raise RuntimeError('Unsafe or stale output. Stop.')
print('Verified',len(compiled),'files,',sum(map(len,compiled.values())),'bytes · excluded',len(files)-len(allow),'source paths')
if len(sys.argv)>1:
    dest=Path(sys.argv[1]).resolve()
    assert not dest.is_relative_to(Path.cwd())
    dest.mkdir(parents=True,exist_ok=True)
    for f,b in compiled.items():
        p=dest/f
        assert p.resolve().is_relative_to(dest)
        p.parent.mkdir(parents=True,exist_ok=True)
        p.write_bytes(b)
    assert {str(f.relative_to(dest)) for f in dest.rglob('*') if f.is_file()}==set(compiled)
