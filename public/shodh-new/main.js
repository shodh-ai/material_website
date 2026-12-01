"use strict";
// Content is visible immediately; the decorative shader initializes independently.
const DEFAULTS_DARK = {c0:'#01050b',c1:'#0d3864',c2:'#6b95c2',c3:'#d6e9fc',speed:1,dist:.38,wave:.25,blur:.95,grain:.04};
const DEFAULTS_LIGHT = {c0:'#c8d8ef',c1:'#8aaed6',c2:'#5a8ec0',c3:'#3a70a8',speed:1,dist:.38,wave:.25,blur:.95,grain:.04};
let baseJson = null, activeScene = null;
let currentTheme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
let P = {...(currentTheme === 'light' ? DEFAULTS_LIGHT : DEFAULTS_DARK)};
function hexToVec3(hex) {
  const h = hex.replace('#', '');
  const r = (parseInt(h.slice(0,2),16)/255).toFixed(8);
  const g = (parseInt(h.slice(2,4),16)/255).toFixed(8);
  const b = (parseInt(h.slice(4,6),16)/255).toFixed(8);
  return `vec3(${r}, ${g}, ${b})`;
}

// ─── Patch JSON with current params and update DOM script tag ────────────────
function updateSceneJson() {
  const json = JSON.parse(JSON.stringify(baseJson));   // deep clone
  const h    = json.history;
  // [0] gradient BG  [1] rect shape  [2] circle shape
  // [3] blur effect  [4] noise effect  [5] grain effect

  // ── Layer 0: animated gradient ────────────────────────────────────────────
  h[0].speed = +(P.speed * 0.25).toFixed(4);

  let f0 = h[0].compiledFragmentShaders[0];
  [P.c0, P.c1, P.c2, P.c3].forEach((hex, i) => {
    f0 = f0.replace(
      new RegExp(`(case ${i}: return )vec3\\([^)]+\\)(;)`),
      `$1${hexToVec3(hex)}$2`
    );
  });
  h[0].compiledFragmentShaders[0] = f0;

  // ── Layers 1 & 2: shape fills ─────────────────────────────────────────────
  h[1].fill = [P.c2, P.c1, P.c0, P.c1, P.c2];
  h[2].fill = [P.c0, P.c1, P.c2];

  // ── Layer 3: gaussian blur (4 passes) ─────────────────────────────────────
  h[3].compiledFragmentShaders = h[3].compiledFragmentShaders.map(s =>
    s.replace(
      /float amount = \([0-9.]+ \* amt\)/,
      `float amount = (${P.blur.toFixed(4)} * amt)`
    )
  );

  // ── Layer 4: fluid noise distortion ───────────────────────────────────────
  h[4].speed = +(P.speed * 0.16).toFixed(4);
  let f4 = h[4].compiledFragmentShaders[0];
  f4 = f4.replace(
    /return mix\(textureCoord, offset, [0-9.]+\);/,
    `return mix(textureCoord, offset, ${P.dist.toFixed(4)});`
  );
  f4 = f4.replace(
    /st \*= 12\. \* [0-9.]+;/,
    `st *= 12. * ${P.wave.toFixed(4)};`
  );
  h[4].compiledFragmentShaders[0] = f4;

  // ── Layer 5: film grain ───────────────────────────────────────────────────
  h[5].speed = +(P.speed * 0.5).toFixed(4);
  let f5 = h[5].compiledFragmentShaders[0];
  f5 = f5.replace(
    /mix\(color\.rgb, blend\(1, grainRGB, color\.rgb\), [0-9.]+\)/,
    `mix(color.rgb, blend(1, grainRGB, color.rgb), ${P.grain.toFixed(4)})`
  );
  h[5].compiledFragmentShaders[0] = f5;

  // Update the inline script tag
  document.getElementById('my-scene-json').innerText = JSON.stringify(json);
}


function renderScene() {
  if (!baseJson || typeof UnicornStudio === 'undefined') return;
  const container = document.getElementById('unicorn-bg');
  if (activeScene) { try { activeScene.destroy(); } catch (_) {} activeScene = null; }
  container.innerHTML = '';
  updateSceneJson();
  return UnicornStudio.addScene({element:container,filePath:'my-scene-json',fps:matchMedia('(max-width:760px)').matches?30:60,scale:1,dpi:Math.min(devicePixelRatio,1.25),lazyLoad:false})
    .then(scene => { activeScene = scene; })
    .catch(() => {});
}
function setTheme(theme) {
  currentTheme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = currentTheme;
  P = {...(currentTheme === 'light' ? DEFAULTS_LIGHT : DEFAULTS_DARK)};
  if (baseJson) renderScene();
}
window.addEventListener('storage', event => { if (event.key === 'shodh-theme') setTheme(event.newValue); });
function loadShaderRuntime() {
  if (typeof UnicornStudio !== 'undefined') return Promise.resolve();
  return new Promise((resolve,reject) => {
    const script = document.createElement('script');
    script.src = 'vendor/unicornStudio.umd.js';script.async = true;script.fetchPriority = 'low';
    script.onload = resolve;script.onerror = reject;document.head.append(script);
  });
}
async function startBackground() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || navigator.connection?.saveData) return;
  try {
    const [response] = await Promise.all([fetch('fluid-config.json'),loadShaderRuntime()]);
    if (!response.ok) return;
    baseJson = await response.json();
    if (!baseJson.history || !baseJson.options) { baseJson = null; return; }
    renderScene();
  } catch (_) { /* The CSS background remains available. */ }
}
if ('requestIdleCallback' in window) requestIdleCallback(startBackground,{timeout:1500});
else setTimeout(startBackground,0);
