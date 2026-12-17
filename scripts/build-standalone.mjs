import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const publicArtDir = path.resolve('public', 'art');
const indexHtmlPath = path.join(distDir, 'index.html');
let html = fs.readFileSync(indexHtmlPath, 'utf8');

// Inline CSS assets
html = html.replace(
  /<link\s+rel="stylesheet"[^>]*href="\/assets\/([^"]+)"[^>]*>/g,
  (_match, fileName) => {
    const css = fs.readFileSync(path.join(distDir, 'assets', fileName), 'utf8');
    return `<style>\n${css}\n</style>`;
  }
);

// Inline JS module bundle and replace /art/*.jpg with embedded base64 data URIs
html = html.replace(
  /<script\s+type="module"[^>]*src="\/assets\/([^"]+)"[^>]*><\/script>/g,
  (_match, fileName) => {
    let js = fs.readFileSync(path.join(distDir, 'assets', fileName), 'utf8');

    for (const artName of ['blade-rain.jpg', 'seoul-gate.jpg', 'jade-palace.jpg', 'cyber-shibuya.jpg']) {
      const artPath = path.join(publicArtDir, artName);
      if (fs.existsSync(artPath)) {
        const b64 = fs.readFileSync(artPath).toString('base64');
        const dataUri = `data:image/jpeg;base64,${b64}`;
        js = js.split(`/art/${artName}`).join(dataUri);
      }
    }

    js = js.replace(/<\/script>/gi, '<\\/script>');
    return `<script type="module">\n${js}\n</script>`;
  }
);

const outPath = path.resolve('koma-standalone.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log('Created standalone file:', outPath, 'size:', fs.statSync(outPath).size);
