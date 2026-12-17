"""Check the public collection, source assets, and shared layer assignments."""
from pathlib import Path
from html.parser import HTMLParser
import hashlib
import json
import re
import shutil
import subprocess
from zipfile import ZipFile

REPO = Path(__file__).resolve().parents[2]
DIST = REPO / 'public/research/library-content'
catalog = json.loads((DIST / 'catalog.json').read_text())['papers']
manifest = json.loads((REPO / 'scripts/research/publication.json').read_text())
layers = json.loads((REPO / 'lib/research-layers.json').read_text())
engineering = json.loads((DIST / 'engineering.json').read_text())
assert [p['id'] for p in catalog] == manifest['flagshipIds']
assert len(catalog) == 4 and len(layers) == 5
assert {p['id'] for p in catalog}.isdisjoint(manifest['retiredPaperIds'])
assert all(not (DIST/'papers'/paper_id).exists() for paper_id in manifest['retiredPaperIds'])
assert [layer['id'] for layer in layers] == ['L1','L2','L3','L4','L5']
expected_routes = ['/research','/research/about'] + ['/research/'+p['slug'] for p in catalog]
assert json.loads((REPO / 'lib/research-routes.json').read_text()) == expected_routes

class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.paper_ids=[]; self.engineering=[]; self.buttons=[]; self.meta={}; self.urls=[]
    def handle_starttag(self, tag, attributes):
        a=dict(attributes)
        if 'data-paper' in a:self.paper_ids.append(a['data-paper'])
        if 'data-engineering' in a:self.engineering.append(a['data-engineering'])
        if 'data-layer' in a:self.buttons.append(a['data-layer'])
        if tag=='meta':self.meta[a.get('property',a.get('name'))]=a.get('content')
        for field in ['src','href']:
            if a.get(field):self.urls.append(a[field])

home=(DIST/'home.html').read_text(); parsed=Page();parsed.feed(home)
assert parsed.paper_ids == [p['id'] for p in catalog]
for paper in catalog:
    path = '/research/' + paper['slug']
    # Each paper card links to its page from the title and the read action.
    assert parsed.urls.count(path) == 2, f'Unexpected additional listing for {path}'
assert not parsed.engineering and 'id="engineering-data"' not in home
assert parsed.buttons == [p['id'] for p in layers]
assert 'Loading papers' not in home
assert '/research/social/lucan.png' not in home and 'Illustrative reconstruction' not in home
for paper in catalog:
    assert f'{paper["publicationType"]} · {paper["pages"]} pages' in home, paper['id']
expected_html={'index.html','home.html','about.html','404.html'}|{p['slug']+'.html' for p in catalog}
assert {p.name for p in DIST.glob('*.html')} == expected_html
for paper in catalog:
    data=(DIST/paper['pdf'].lstrip('/')).read_bytes()
    assert hashlib.sha256(data).hexdigest()==paper['sha256'],paper['id']
    if shutil.which('pdfinfo'):
        info=subprocess.check_output(['pdfinfo',str(DIST/paper['pdf'].lstrip('/'))],text=True)
        assert int(re.search(r'^Pages:\s+(\d+)',info,re.M)[1])==paper['pages'],paper['id']
    for field in ['pdf','text','report','bibtex','tex','latexBundle']:
        if paper.get(field):assert (DIST/paper[field].lstrip('/')).is_file(),(paper['id'],field)
    if paper['slug'] == 'antibody-pose-canonicalization':
        blog_pdf = REPO / 'public/blog' / Path(paper['engineeringPath']).name / Path(paper['pdf']).name
        assert blog_pdf.read_bytes() == data, 'Engineering PDF differs from Research PDF'
    if paper['slug'] in {'antibody-pose-canonicalization', 'beyond-reconstruction-error'} and paper.get('latexKind') == 'derived':
        with ZipFile(DIST / paper['latexBundle']) as bundle:
            assert bundle.read('reference.pdf') == data
            assert bundle.read('main.tex') == (DIST / paper['tex']).read_bytes()
            assert bundle.read('manuscript.txt') == (DIST / paper['text']).read_bytes()
            assert paper['sha256'] in bundle.read('main.tex').decode()
    page=Page();page.feed((DIST/(paper['slug']+'.html')).read_text())
    if paper.get('revised'):
        assert f'Revised {paper["revised"]}' in home
        assert f'Revised {paper["revised"]}' in (DIST/(paper['slug']+'.html')).read_text()
    for resource in paper.get('resources', []):
        assert resource['url'] in page.urls, resource['title']
    assert page.meta['og:image'].startswith('https://shodh.ai/research/'),paper['id']
    assert page.meta['og:title']==paper['title']
    for url in page.urls:
        path=url.split('?',1)[0]
        if path.startswith('/research/papers/') or path.startswith('/research/social/'):
            assert (DIST/path[len('/research/'):]).is_file(),url
l1_papers={p['id'] for p in catalog if 'L1' in p['layers']}
l1_blogs={p['slug'] for p in engineering if 'L1' in p['layers']}
assert l1_papers == {'P26'}
assert {'h100-bit-exact-triton','tf32-rheology-flow'} <= l1_blogs
assert all(source not in expected_routes and target in expected_routes for source,target in manifest['redirects'].items())
sitemap=(DIST/'sitemap.xml').read_text()
assert all('https://shodh.ai'+path in sitemap for path in expected_routes)
assert all(source not in sitemap for source in manifest['redirects'])
main=(REPO/'public/shodh-new/index.html').read_text()
assert 'AI can now design the molecules,<br> we build the world models to manufacture them' in main
assert 'Shader Controls' not in main and 'controlPanel' not in main and 'Reset to Defaults' not in main
assert 'id="loader"' not in main and 'loading-lock' not in main
nav=re.search(r'<nav class="nav-links".*?</nav>',main,re.S)[0]
assert re.findall(r'href="([^"]+)"',nav)==['/research','/engineering']
for js in ['public/shodh-new/main.js','scripts/research/app.js','scripts/research/build_engineering.cjs','next.config.mjs']:
    subprocess.run(['node','--check',str(REPO/js)],check=True)
print(f'Verified {len(catalog)} manuscript hashes/page counts, a papers-only research catalog, separate engineering metadata, and clean URLs.')
