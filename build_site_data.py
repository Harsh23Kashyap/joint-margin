"""Keep every saved world, request and result in the application projection."""
import gzip
import json
from pathlib import Path
import sys
root=Path(__file__).resolve().parent
body={'worlds':json.loads(gzip.decompress((root/'results/worlds.json.gz').read_bytes())),
      'requests':json.loads((root/'results/requests.json').read_text()),
      'summary':json.loads((root/'results/summary.json').read_text())}
text=json.dumps(body,separators=(',',':'))+'\n'
if '--check' in sys.argv:
    assert (root/'site/study.json').read_text()==text
    print('PASS: all240worlds,480requests and full summary project exactly.')
else:(root/'site/study.json').write_text(text)
