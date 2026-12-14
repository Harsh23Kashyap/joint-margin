"""Check the sealed first study and reproduce all scientific bodies afresh."""
import gzip
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
root=Path(__file__).resolve().parent
for manifest in ['SCIENTIFIC_SEAL.json','WEBSITE_RELEASE.json']:
    for name,digest in json.loads((root/manifest).read_text()).items():
        assert hashlib.sha256((root/name).read_bytes()).hexdigest()==digest,(manifest,name)
for name,digest in json.loads((root/'SOURCE_EXECUTION.json').read_text())['executed_source'].items():
    assert hashlib.sha256((root/name).read_bytes()).hexdigest()==digest,name
for command in [['python3','preflight.py'],['python3','check_results.py'],['python3','build_site_data.py','--check'],['node','check_browser_math.mjs']]:
    subprocess.run(command,cwd=root,check=True)
with tempfile.TemporaryDirectory(prefix='joint-margin-fresh-') as d:
    target=Path(d)
    for name in ['packing.py','study.py']:shutil.copyfile(root/name,target/name)
    subprocess.run(['python3',str(target/'study.py')],check=True,capture_output=True)
    for name in ['manifest.json','worlds.json.gz','requests.json','summary.json']:
        original=(root/'results'/name).read_bytes();fresh=(target/'results'/name).read_bytes()
        if name.endswith('.gz'):original=gzip.decompress(original);fresh=gzip.decompress(fresh)
        assert original==fresh,name
runtime={str(p.relative_to(root)) for p in (root/'site').rglob('*') if p.is_file()}
assert runtime==set(json.loads((root/'WEBSITE_RELEASE.json').read_text()))
print('PASS: original science/execution seals, independent proofs, complete projection, browser math and fresh scientific bodies.')
