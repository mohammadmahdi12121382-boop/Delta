// انتشار آپدیت داخل بازی:  node tools/release.js "توضیح تغییرات"
// قبلش D.VERSION را در src/core.js زیاد کنید، بعدش commit و push کنید.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..');
require('./build.js');
const version = Number(fs.readFileSync(path.join(root, 'src/core.js'), 'utf8').match(/VERSION:\s*(\d+)/)[1]);
const data = fs.readFileSync(path.join(root, 'dist/delta-strike.html'));
fs.mkdirSync(path.join(root, 'update'), { recursive: true });
fs.writeFileSync(path.join(root, 'update/game.html'), data);
fs.writeFileSync(path.join(root, 'update/version.json'), JSON.stringify({
  version, minApp: 2, size: data.length,
  sha256: crypto.createHash('sha256').update(data).digest('hex'),
  notes: process.argv[2] || '',
}, null, 2) + '\n');
console.log('update/ آمادهٔ نسخهٔ', version);
