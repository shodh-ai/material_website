"""Build the curated, crawler-readable research collection on the main domain."""
from pathlib import Path
import runpy
import shutil
import subprocess
import sys

SOURCE = Path(__file__).resolve().parent
REPO = SOURCE.parent.parent
DIST = REPO / 'public/research/library-content'
DIST.mkdir(parents=True, exist_ok=True)
for name in ['styles.css', 'app.js', 'brand-background.js']:
    shutil.copy2(SOURCE / name, DIST / name)
subprocess.run(['node', str(SOURCE / 'build_engineering.cjs')], cwd=REPO, check=True)
if str(SOURCE) not in sys.path:
    sys.path.insert(0, str(SOURCE))
runpy.run_path(str(SOURCE / 'build_static.py'), run_name='__main__')
