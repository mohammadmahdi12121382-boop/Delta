// همهٔ فایل‌ها را در یک HTML تک‌فایلی می‌ریزد: node tools/build.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
// خط‌پایان‌ها یکسان می‌شوند تا بیلد ویندوز و لینوکس بایت‌به‌بایت یکی باشد
// (sha256 داخل update/version.json به همین فایل وابسته است)
const lf = s => s.replace(/\r\n?/g, '\n');
const html = lf(read('index.html'))
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${lf(read('style.css'))}</style>`)
  .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${lf(read(f))}</script>`);
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', 'delta-strike.html'), html);
console.log('dist/delta-strike.html', (html.length / 1024).toFixed(1) + ' KB');
