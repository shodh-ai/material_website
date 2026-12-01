"""Render the curated research library and its shared engineering layer index."""
import html
import json
from pathlib import Path
from xml.sax.saxutils import escape as xml
from research_art import art_svg, domain_key

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parent.parent
DIST = REPO / 'public/research/library-content'
BASE = 'https://shodh.ai/research'
VERSION = '20261201-flagships'
e = lambda value: html.escape(str(value), quote=True)
THEME_BOOT = "<script>try{document.documentElement.dataset.theme=localStorage.getItem('shodh-theme')==='light'?'light':'dark'}catch(_){}</script>"
THEME_TOGGLE = ('<button class="theme-toggle" id="theme-toggle" type="button" aria-label="Use light mode">'
 '<svg class="icon-sun" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.4 1.4m12.8 12.8 1.4 1.4M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>'
 '<svg class="icon-moon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg></button>')


def asset(path):
    if path.startswith(('https://', '/research/', '/blog/')):
        return path
    return '/research/' + path.lstrip('/')


def json_data(value):
    return json.dumps(value, ensure_ascii=False).replace('<', '\\u003c')


def build():
    papers = json.loads((DIST / 'catalog.json').read_text())['papers']
    manifest = json.loads((ROOT / 'publication.json').read_text())
    layers = json.loads((REPO / 'lib/research-layers.json').read_text())
    engineering = json.loads((DIST / 'engineering.json').read_text())
    layer_map = {layer['id']: layer for layer in layers}
    assert [p['id'] for p in papers] == manifest['flagshipIds'], 'Only approved flagships may be published'
    assert len({p['slug'] for p in papers}) == len(papers) == 6
    assert all(p.get('layers') and set(p['layers']) <= set(layer_map) for p in papers)
    by_id = {p['id']: p for p in papers}

    def layer_label(ids):
        return ' · '.join(layer_map[key]['id'] + ' ' + layer_map[key]['name'] for key in ids)

    def byline(p):
        return f'<p class="paper-meta byline">By {e(", ".join(p["authors"]))}</p>' if p.get('authors') else ''

    def status(p):
        return f'{e(p.get("publicationType", "Working paper"))} · {p["pages"]} pages'

    def card(p):
        highlight = f'<p class="paper-highlight">{e(p["highlight"])}</p>' if p.get('highlight') else ''
        return f'''<article class="paper-row reveal" data-paper="{e(p['id'])}" data-domain="{domain_key(p['domain'])}" data-layers="{e(' '.join(p['layers']))}"><div class="card-art">{art_svg(p['domain'])}</div><div class="paper-summary"><span class="eyebrow">{e(layer_label(p['layers']))}</span><h3><a href="/research/{p['slug']}">{e(p.get('displayTitle', p['title']))}</a></h3>{byline(p)}<p>{e(p['question'])}</p>{highlight}<details class="list-abstract"><summary>Abstract</summary><p>{e(p['abstract'])}</p></details><span class="paper-meta">{status(p)}</span></div><a class="read-link" href="/research/{p['slug']}">Read paper <span aria-hidden="true">→</span></a></article>'''

    def engineering_card(post):
        cover = post['cover']
        return f'''<article class="engineering-card reveal" data-engineering="{e(post['slug'])}" data-layers="{e(' '.join(post['layers']))}"><a href="{e(post['url'])}"><div class="engineering-cover"><img src="{e(cover['src'])}" width="{cover['width']}" height="{cover['height']}" loading="lazy" alt="{e(cover['alt'])}"></div><span class="eyebrow">{e(layer_label(post['layers']))}</span><h3>{e(post['title'])}</h3><p>{e(post['description'])}</p><span class="read-link">Read engineering article <span aria-hidden="true">→</span></span></a></article>'''

    def shell(title, description, path, body, paper=None):
        canonical = BASE + path
        image = 'https://shodh.ai' + asset(paper['ogImage'] if paper else '/social/research.png')
        structured = {'@context': 'https://schema.org', '@type': 'ScholarlyArticle' if paper else 'CollectionPage', 'name': title, 'description': description, 'url': canonical}
        authors = ''
        citation = ''
        if paper:
            structured.update(headline=paper['title'], abstract=paper['abstract'], encoding={'@type': 'MediaObject', 'contentUrl': 'https://shodh.ai' + asset(paper['pdf']), 'encodingFormat': 'application/pdf'})
            if paper.get('authors'):
                structured['author'] = [{'@type': paper.get('authorType', 'Person'), 'name': name} for name in paper['authors']]
            authors = ''.join(f'<meta name="author" content="{e(name)}"><meta name="citation_author" content="{e(name)}">' for name in paper.get('authors', []))
            citation = f'<meta name="citation_title" content="{e(paper["title"])}"><meta name="citation_pdf_url" content="https://shodh.ai{e(asset(paper["pdf"]))}">'
        else:
            structured['hasPart'] = [{'@type': 'ScholarlyArticle', 'name': p['title'], 'url': BASE + '/' + p['slug']} for p in papers]
        image_alt = paper.get('ogAlt', title) if paper else title
        width, height = (paper.get('ogWidth', 1200), paper.get('ogHeight', 630)) if paper else (1200, 630)
        return f'''<!doctype html>
<html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">{THEME_BOOT}
<title>{e(title)} — Shodh Research</title><meta name="description" content="{e(description)}"><meta name="theme-color" content="#01050b"><link rel="canonical" href="{canonical}">
<meta property="og:type" content="{'article' if paper else 'website'}"><meta property="og:site_name" content="Shodh Research"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(description)}"><meta property="og:url" content="{canonical}"><meta property="og:image" content="{image}"><meta property="og:image:width" content="{width}"><meta property="og:image:height" content="{height}"><meta property="og:image:alt" content="{e(image_alt)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(title)}"><meta name="twitter:description" content="{e(description)}"><meta name="twitter:image" content="{image}">{authors}{citation}
<link rel="icon" href="/research/brand/shodh-brandmark.svg" type="image/svg+xml"><link rel="preload" href="/research/brand/Syne-Variable.ttf" as="font" type="font/ttf" crossorigin><link rel="stylesheet" href="/research/styles.css?v={VERSION}">
<script type="application/ld+json">{json_data(structured)}</script></head><body><div id="brand-background" aria-hidden="true"></div><a class="skip" href="#main">Skip to research</a><header class="header"><a class="brand" href="/" aria-label="Shodh AI home"><img class="wordmark" src="/research/brand/shodh-wordmark.svg" width="136" height="32" alt="Shodh AI"><span class="brand-sub">Research</span></a><nav aria-label="Main navigation"><a href="/">Home</a><a href="/engineering">Engineering</a><a href="/careers">Careers</a></nav>{THEME_TOGGLE}</header>
<main id="main" tabindex="-1">{body}</main><footer><a class="brand" href="/" aria-label="Shodh AI home"><img class="wordmark" src="/research/brand/shodh-wordmark.svg" width="108" height="26" alt="Shodh AI"><span class="brand-sub">Research</span></a></footer>
<script id="paper-data" type="application/json">{json_data(papers)}</script><script id="engineering-data" type="application/json">{json_data(engineering)}</script><script id="layer-data" type="application/json">{json_data(layers)}</script><script src="/research/app.js?v={VERSION}" defer></script><script src="/research/brand-background.js?v={VERSION}" defer></script></body></html>'''

    stack_items = ''.join(f'<li><button class="stack-layer" type="button" data-layer="{layer["id"]}" aria-pressed="false" aria-controls="paper-list engineering-list"><strong class="stack-name"><span>{layer["id"]} ·</span> {e(layer["name"])}</strong><span class="stack-caption">{e(layer["subtitle"])}</span></button></li>' for layer in layers)
    stack = f'<section class="architecture reveal" aria-labelledby="stack-title"><div class="stack-top"><h2 id="stack-title">Our physical intelligence stack</h2><button class="text-link" id="all-layers" type="button" aria-controls="paper-list engineering-list" aria-pressed="true" data-enhanced hidden>All layers</button></div><p class="stack-help">Explore the papers and engineering behind each layer.</p><ol class="stack-diagram">{stack_items}</ol></section>'
    lucan, antibody = by_id['LUCAN10B'], by_id['ANTIBODY20']
    featured = f'''<section class="related featured" id="featured-papers"><h2>Featured papers &amp; technical reports</h2><div class="bento"><a class="bento-card bento-main reveal" href="/research/{lucan['slug']}"><div class="bento-media"><img src="/research/social/lucan-10b-rollouts.png" width="1260" height="600" alt="Measured The Well rollout and OOD transfer plots from LUCAN-10B-Physics, Figure 3b"></div><span class="eyebrow">L4 · LUCAN · Technical Report · 17 pages</span><h3>LUCAN-10B-Physics</h3><p class="featured-summary">A sparse foundation model for cross-scale physical prediction, with measured PDEBench and The Well results.</p><span class="read-link">Read the technical report <span aria-hidden="true">→</span></span></a><a class="bento-card bento-antibody reveal" href="/research/{antibody['slug']}"><div class="bento-media"><img src="/blog/antibody-tokenizer-rotation-invariance/sequence-anchored-frame.png" width="1465" height="522" loading="lazy" alt="Sequence-anchored frame: align, then encode"></div><span class="eyebrow">L2 · LURTEE · Research Paper · 20 pages</span><h3>Sequence-Anchored Antibody Canonicalization</h3><span class="read-link">Read the paper <span aria-hidden="true">→</span></span></a></div></section>'''
    collection = f'''<section class="collection" id="research-and-engineering" aria-labelledby="collection-title"><div class="section-top"><h2 id="collection-title" tabindex="-1">Papers &amp; engineering</h2><label class="search" hidden data-enhanced><input id="search" type="search" placeholder="Search papers and engineering" aria-label="Search papers and engineering"></label></div><div class="results-summary"><p class="result-count" id="result-count" role="status" aria-live="polite">{len(papers)} flagship papers · {len(engineering)} engineering articles</p><button class="reset-filters" id="reset-filters" type="button" hidden>Show all layers</button></div><h3 class="collection-label">Flagship papers</h3><div class="paper-list" id="paper-list">{''.join(card(p) for p in papers)}</div><p class="empty-results" id="papers-empty" hidden>No flagship papers match this layer.</p><h3 class="collection-label engineering-label">Engineering articles</h3><div class="engineering-list" id="engineering-list">{''.join(engineering_card(post) for post in engineering)}</div><p class="empty-results" id="engineering-empty" hidden>No engineering articles match this layer.</p></section>'''
    body = '<div class="container"><section class="hero"><span class="eyebrow">Shodh Research</span><h1>Research<br>at <span>Shodh.</span></h1><p>Flagship papers and technical reports on physical prediction, scientific representations, and fail-closed validation.</p><div class="actions"><a class="button" href="#collection-title">Explore the work</a><a class="button secondary" href="/engineering">Engineering at Shodh</a></div></section>' + stack + featured + collection + '</div>'
    home = shell('Physical AI research & engineering', 'Six flagship papers and technical reports across physical prediction, scientific representations, and fail-closed validation, with the engineering behind each layer.', '', body)
    (DIST / 'index.html').write_text(home)
    (DIST / 'home.html').write_text(home)

    for p in papers:
        limitations = '<h3>Limitations</h3><ul>' + ''.join(f'<li>{e(item)}</li>' for item in p['limitations']) + '</ul>' if p.get('limitations') else ''
        report = f'<a href="{e(asset(p["report"]))}">Read the verification notes</a>' if p.get('report') else ''
        notes = f'<details class="research-notes"><summary>Scope &amp; supporting notes</summary><div>{limitations}{report}</div></details>' if limitations or report else ''
        bundle = f'<a href="{e(asset(p["latexBundle"]))}" class="button secondary" download>Download LaTeX package</a>' if p.get('latexBundle') else ''
        refs = f'<a href="{e(asset(p["bibtex"]))}" class="text-link" download>References (BibTeX)</a>' if p.get('bibtex') else ''
        engineering_link = f'<a href="{e(p["engineeringPath"])}" class="text-link">Related engineering</a>' if p.get('engineeringPath') else ''
        latex_note = '<p class="publication-note">The LaTeX package contains a PDF-derived transcription.</p>' if p.get('latexKind') == 'derived' else ''
        figures = ''.join(f'<figure><img class="social-figure" src="{e(f["src"])}" loading="lazy" alt="{e(f["alt"])}"><figcaption>{e(f["caption"])}</figcaption></figure>' for f in p.get('figures', []))
        related = [q for q in papers if q['id'] != p['id'] and set(q['layers']) & set(p['layers'])]
        related_html = '<section class="related"><h2>Related flagship papers</h2><div class="related-grid">' + ''.join(f'<a href="/research/{q["slug"]}"><h3>{e(q.get("displayTitle",q["title"]))}</h3></a>' for q in related[:3]) + '</div></section>' if related else ''
        page_body = f'''<div class="container"><div class="breadcrumb"><a href="/research">All research</a></div><header class="paper-heading" data-domain="{domain_key(p['domain'])}"><div class="heading-art">{art_svg(p['domain'])}</div><span class="eyebrow">{e(layer_label(p['layers']))}</span><h1>{e(p['title'])}</h1>{byline(p)}<p class="paper-meta">{status(p)}</p><div class="actions"><a href="{e(asset(p['pdf']))}" class="button">Read PDF</a><a href="{e(asset(p['pdf']))}" class="button secondary" download="{e(p.get('downloadName',p['title']+'.pdf'))}">Download PDF</a>{bundle}{refs}{engineering_link}</div></header><div class="paper-content"><section class="abstract" aria-labelledby="abstract-title"><h2 id="abstract-title">Abstract</h2><p>{e(p['abstract'])}</p></section>{notes}{figures}{latex_note}<p class="publication-note">This is a {e(p.get('publicationType','Working paper').lower())}. Please refer to the manuscript for methods, results, and limitations.</p></div>{related_html}</div>'''
        (DIST / (p['slug'] + '.html')).write_text(shell(p['title'], p['abstract'][:250], '/' + p['slug'], page_body, p))
    about = '<div class="container"><section class="about-page"><span class="eyebrow">About Shodh Research</span><h1>Exploring AI<br>for science.</h1><div class="about-copy"><p>Our research connects verified simulation, physics-faithful representations, fail-closed validation, and sparse physical foundation models.</p><p>The public library contains six selected manuscripts. Each describes its methods, evidence, and limitations. Layer filters connect these papers to the engineering articles behind the work.</p><a class="button" href="/research">Explore the flagship papers</a></div></section></div>'
    (DIST / 'about.html').write_text(shell('About our research', 'The physical intelligence stack and flagship research at Shodh AI.', '/about', about))
    missing = shell('Page not found', 'Explore the curated Shodh Research collection.', '/404', '<div class="container"><section class="empty"><h1>Page not found</h1><a href="/research">Explore the flagship papers</a></section></div>')
    (DIST / '404.html').write_text(missing.replace('<meta name="description"', '<meta name="robots" content="noindex"><meta name="description"', 1))
    urls = ['', '/about'] + ['/' + p['slug'] for p in papers]
    (DIST / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{xml(BASE + path)}</loc></url>\n' for path in urls) + '</urlset>\n')
    (DIST / 'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: https://shodh.ai/sitemap.xml\n')
    (DIST / 'routes.json').write_text(json.dumps({p['id']: '/research/' + p['slug'] for p in papers}, indent=2) + '\n')
    expected = {'index.html','home.html','about.html','404.html'} | {p['slug']+'.html' for p in papers}
    for path in DIST.glob('*.html'):
        if path.name not in expected:
            path.unlink()
    print(f'Generated {len(papers)} flagship paper pages and {len(engineering)} linked engineering articles.')


if __name__ == '__main__':
    build()
