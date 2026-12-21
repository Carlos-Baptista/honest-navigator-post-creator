// Tests for sanitizeBrand (the block between /*PURE:BRAND:START*/ and /*PURE:BRAND:END*/).
const fs = require('fs');
const html = fs.readFileSync(process.env.APP_HTML || '../index.html', 'utf8');
const block = html.split('/*PURE:BRAND:START*/')[1].split('/*PURE:BRAND:END*/')[0];
const DEFAULT_BRAND = { headingFontName: 'd', headingFontUrl: 'fonts/h.woff2', bodyFontName: 'd', bodyFontUrl: 'fonts/b.woff2',
  colors: { base: '#1C1B17', text: '#EDE5D8', accent: '#C8601A', secondary: '#909C78', light: '#C8A040' } };
const { sanitizeBrand } = new Function('DEFAULT_BRAND', 'localStorage', block + 'return { sanitizeBrand };')(DEFAULT_BRAND, {});

let fails = 0, passes = 0;
function ok(cond, msg) { if (cond) passes++; else { fails++; console.log('FAILED:', msg); } }
const font = (u) => sanitizeBrand({ colors: {}, headingFontUrl: u, headingFontName: 'X' }).headingFontUrl;

ok(font('data:font/woff2;base64,d09GMgABAAA=') === 'data:font/woff2;base64,d09GMgABAAA=', 'a base64 font is kept');
ok(font('data:application/octet-stream;base64,AAEAAA==') !== 'fonts/h.woff2', 'a font with a generic type is kept');
ok(font('data:font/woff2;base64,AAAA") , url("https://evil.test/x.woff2') === 'fonts/h.woff2', 'a second url() is refused');
ok(font('data:font/woff2,plain") url(https://evil.test/x') === 'fonts/h.woff2', 'a non-base64 data URI is refused');
ok(font('https://evil.test/x.woff2') === 'fonts/h.woff2', 'a remote URL is refused');
ok(sanitizeBrand({ colors: { base: 'red' } }).colors.base === '#1C1B17', 'an invalid colour falls back');

console.log(`${passes} ok, ${fails} failed`);
process.exit(fails ? 1 : 0);
