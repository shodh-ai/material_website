# Curated research on the main domain

`material_website` owns the research library, engineering articles, and company website. The public research catalog contains four approved flagship manuscripts listed in `scripts/research/publication.json`. Withdrawn manuscript assets are retained in dated directories under `archive/research/`, outside `public/`.

## Publish

```sh
npm install
npm run research:build
python3 scripts/research/check_publication.py
npm run build
```

Publishing uses Python 3's standard library plus the repository's existing Node/TypeScript dependency. `build_engineering.cjs` extracts public article metadata from `app/blog/posts/index.ts` without executing article components. The generated HTML, CSS, JavaScript, metadata, and engineering index are committed for the normal website deployment.

- `public/research/library-content/catalog.json`: approved manuscripts, PDF hashes, figures, and layer assignments.
- `lib/research-layers.json`: numbered layers and public subtitles.
- `app/blog/posts/index.ts`: shared engineering metadata and layer assignments.
- `lib/research-routes.json`: clean public research URLs and the main sitemap's research entries.
- `scripts/research/publication.json`: approved manuscript IDs and retired article redirects.
- `next.config.mjs`: local static rewrites and permanent redirects for replaced/retired article URLs.

The four entries are LUCAN-10B-Physics, the 20-page antibody canonicalization manuscript, the falsification framework, and the current H100 reactor pipeline preprint. Each appears once in the searchable paper list. Actual manuscript titles and PDF bytes are preserved. The 17-page LUCAN technical report includes the measured Figure 3b rollout plot on its paper page. The withdrawn Maxwell-field paper (P12) is archived under `archive/research/2026-12-02/`. The cyclic mechanics paper (P01) is archived under `archive/research/2026-12-02-cyclic-mechanics/`.

The layer buttons filter the research papers. Content remains available as HTML without JavaScript. Engineering articles are listed separately at `/engineering`.

## Withdrawing or restoring work

A withdrawal removes the paper from the public catalog, routes, and sitemap, and moves its public manuscript/supporting assets and obsolete page into the non-public repository archive. Do not leave an old PDF, extracted text, or LaTeX download under `public/`. The older 13-page antibody draft is withdrawn; its clean article URL redirects to the current 20-page manuscript. Existing article URLs use the redirects recorded in the publication manifest.

Republishing requires an explicit editorial decision, inclusion in the publication manifest, restoration of approved assets, and regeneration. Preserve existing PDF bytes and hashes unless a new manuscript was explicitly supplied.

## Old hostname

The existing `research.shodh.ai` project must be connected to [the redirect-only directory](../../deploy/legacy-research-redirect/README.md) by its hosting owner. The main-domain library is independent of that hosting project. Repository changes alone do not activate the old-host redirect.
