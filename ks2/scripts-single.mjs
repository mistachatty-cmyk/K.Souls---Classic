// node scripts-single.mjs  ->  dist-single/index.html holding both editions
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';

const bundle = (name) => {
  execSync('npx vite build -c vite.single.config.ts --mode single', { env: { ...process.env, EDITION: name }, stdio: 'inherit' });
  const dir = `dist-single/${name}`;
  const assets = existsSync(`${dir}/assets`) ? readdirSync(`${dir}/assets`) : [];
  const css = assets.filter((f) => f.endsWith('.css')).map((f) => readFileSync(`${dir}/assets/${f}`, 'utf8')).join('\n');
  const js = readFileSync(`${dir}/app.js`, 'utf8').replace(/<\/script/g, '<\\/script').replace(/<!--/g, '<\\!--');
  return `<template id="css-${name}"><style>${css}</style></template>\n<script type="text/plain" id="js-${name}">${js}</script>`;
};

const style = readFileSync('index.html', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0];
const loader = `<script>
  var h = location.hash.slice(1), saved = null;
  try { saved = localStorage.getItem('kinetic-souls-2.edition.v1'); } catch (e) {}
  var pick = h === 'classic' || h === 'modern' ? h : saved === 'classic' ? 'classic' : 'modern';
  document.head.append(document.getElementById('css-' + pick).content.cloneNode(true));
  var s = document.createElement('script'); s.type = 'module'; s.textContent = document.getElementById('js-' + pick).textContent; document.body.append(s);
</script>`;
const parts = ['modern', 'classic'].map(bundle).join('\n');
writeFileSync('dist-single/index.html', `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kinetic Souls 2 test build</title>
<meta name="claude:search" content="Playable test build of Kinetic Souls 2, a pixel auto battle arena game. Fighters spawn and bounce around a dark arena while you pick modes and settings. A button switches between the Classic and Modern versions.">${style}</head>
<body><div id="root"></div>
${parts}
${loader}
</body></html>`);
