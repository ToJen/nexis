const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '../dist');
const srcDir = path.join(__dirname, '../src');

if (!fs.existsSync(distDir)) fs.mkdirSync(distDir, { recursive: true });
['popup', 'background', 'content'].forEach(d => {
  const p = path.join(distDir, d);
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
});

fs.copyFileSync(path.join(__dirname, '../manifest.json'), path.join(distDir, 'manifest.json'));
fs.copyFileSync(path.join(srcDir, 'popup/popup.html'), path.join(distDir, 'popup/popup.html'));
fs.copyFileSync(path.join(srcDir, 'popup/popup.css'), path.join(distDir, 'popup/popup.css'));

async function build() {
  await esbuild.build({
    entryPoints: [
      path.join(srcDir, 'content/content.ts'),
      path.join(srcDir, 'popup/popup.ts'),
      path.join(srcDir, 'background/background.ts'),
    ],
    bundle: true,
    outdir: distDir,
    outbase: srcDir,
    format: 'iife',
    platform: 'browser',
    target: ['chrome96'],
    sourcemap: false,
    logLevel: 'info',
  });
  console.log('Extension built to dist/');
}

const watch = process.argv.includes('--watch');
if (watch) {
  esbuild.context({
    entryPoints: [
      path.join(srcDir, 'content/content.ts'),
      path.join(srcDir, 'popup/popup.ts'),
      path.join(srcDir, 'background/background.ts'),
    ],
    bundle: true,
    outdir: distDir,
    outbase: srcDir,
    format: 'iife',
    platform: 'browser',
    target: ['chrome96'],
  }).then(ctx => ctx.watch());
} else {
  build();
}
