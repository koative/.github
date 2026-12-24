/**
 * Draws the product posters in this folder: `bun assets/products.ts [folder for the PNGs]`.
 * Every picture comes from the product's own repository, checked out beside this one.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const dev = path.resolve(import.meta.dir, '../..');
const out = path.resolve(process.argv[2] ?? '.qa/products');
mkdirSync(out, { recursive: true });
const file = (name: string) => `file://${dev}/${name}`;
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sizes = { wide: [400, 184], mobile: [208, 184] } as const;
type Size = keyof typeof sizes;

type Row = [slug: string, name: string, category: number, color: string, hue: number, strength: number, stars: number, icon: 0 | 1];
const known = ((await (await fetch('https://openmacapps.com/wall.json')).json()) as { apps: Row[] }).apps
  .filter((row) => row[7] && row[4] >= 0)
  .sort((a, b) => b[6] - a[6]);
const icon = (slug: string) => {
  const [name] = new Bun.Glob('icon.*').scanSync(`${dev}/openmacapps/content/apps/${slug}/assets`);
  return file(`openmacapps/content/apps/${slug}/assets/${name}`);
};
/** The best known apps with a coloured icon, in the order of the rainbow, around an opening for the words. */
function wall(size: Size) {
  const [width, height] = sizes[size];
  const wide = size === 'wide';
  const pitch = wide ? 29 : 31;
  const covered = (x: number, y: number) => (wide ? x < 222 : y > 132);
  const cells: [number, number][] = [];
  for (let y = height + pitch * 0.2; y > -pitch; y -= pitch)
    for (let x = width + pitch * 0.2; x > -pitch; x -= pitch)
      if (!covered(x, y)) cells.push([x, y]);
  // Round the rainbow the way the light falls: red at the top, violet at the foot.
  cells.sort((a, b) => a[1] + a[0] * 0.25 - (b[1] + b[0] * 0.25));
  return known
    .slice(0, cells.length)
    .sort((a, b) => ((a[4] + 20) % 360) - ((b[4] + 20) % 360))
    .map(([slug], i) => `<img src="${icon(slug)}" style="position:absolute;width:${pitch * 0.86}px;height:${pitch * 0.86}px;object-fit:contain;left:${cells[i][0] - pitch * 0.43}px;top:${cells[i][1] - pitch * 0.43}px">`)
    .join('');
}

/** The app icon's fan of photos in its bucket, as on bucketdeck.com. */
const deck = (() => {
  const cards = ([['arches', -17], ['vases', 17], ['headphones', 0]] as const)
    .map(([name, turn], i) => `<clipPath id="c${i}"><rect x="347" y="134" width="330" height="560" rx="62"/></clipPath><g transform="rotate(${turn} 512 900)"><image href="${file(`openbucket/docs/demo-assets/studio/aw26-${name}.jpg`)}" x="347" y="134" width="330" height="560" preserveAspectRatio="xMidYMid slice" clip-path="url(#c${i})"/></g>`)
    .join('');
  return `<svg class="deck" viewBox="120 90 784 830"><linearGradient id="b" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#cfe0ff"/></linearGradient>${cards}<path d="M204 520q0-46 46-46h524q46 0 46 46v64a308 308 0 0 1-616 0Z" fill="url(#b)"/></svg>`;
})();

const posters: Record<string, (size: Size) => string> = {
  openmacapps: (size) => `${wall(size)}<img class="logo" src="${file('openmacapps/public/brand/lockup-light.svg')}"><h1>Mac apps<br>with nothing<br>to hide</h1>`,
  bucketdeck: () => `${deck}<div class="logo"><img src="${file('openbucket/brand/mark/bucketdeck-mark-white.svg')}">Bucketdeck</div><h1>See into<br>your<br>buckets.</h1>`,
  crispcompress: () => `<img class="photo" src="${file('rast/public/samples/street-cafe.stareproof.avif')}"><i class="thread"></i><svg class="ring" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4"><path d="M12 0V9"/><circle cx="12" cy="15.5" r="6.3"/></svg><div class="logo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M0 3.5H24M12 3.5V9"/><circle cx="12" cy="15.5" r="6.3"/></svg>CrispCompress</div><p class="tag"><b>342 KB</b>62% smaller</p><h1><span>The smallest image</span><br><span>that still looks the same.</span></h1>`,
  heedok: () => `<svg class="h" viewBox="0 0 24 24"><path d="M5.5 2.5V21.5 M5.5 12.6C5.5 8.9 8.4 6.8 12 6.8S18.5 8.9 18.5 12.6V21.5" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="16.9" r="2.6" fill="#9099ff"/></svg><img class="logo" src="${file('heedok/docs/marka/heedok-logo-white.svg')}"><h1>Health monitoring<br>for web products</h1><p class="note">In development</p>`,
};

const css = `
@font-face{font-family:Mona;src:url(${file('openmacapps/src/assets/fonts/mona-sans-latin.woff2')});font-weight:200 900;font-stretch:75% 125%}
@font-face{font-family:Funnel;src:url(${file('openbucket/site/src/assets/fonts/funnel-display.woff2')});font-weight:300 800}
@font-face{font-family:Archivo;src:url(${file('rast/node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2')});font-weight:100 900;font-stretch:62% 125%}
@font-face{font-family:Geist;src:url(${file('heedok/node_modules/.bun/@fontsource-variable+geist@5.3.0/node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')});font-weight:100 900}
*{margin:0;box-sizing:border-box}
body{position:relative;overflow:hidden;width:var(--w);height:var(--h);-webkit-font-smoothing:antialiased}
.logo{position:absolute;left:20px;top:18px;height:18px;display:flex;align-items:center;gap:6px;font-size:16px;line-height:1}
.logo>*{height:100%}
h1{position:absolute;left:20px;bottom:18px;font-size:29px;line-height:.98}
.openmacapps{background:#f1f2f4;color:#111214;font-family:Mona}
.openmacapps h1{font-weight:760;font-stretch:112%;letter-spacing:-.035em}
.bucketdeck{background:#1160ea;color:#fff;font-family:Funnel;font-weight:700}
.bucketdeck h1{font-weight:800;letter-spacing:-.02em;font-size:32px}
.deck{position:absolute;width:204px;left:180px;top:12px}
.crispcompress{background:#7a7a7a;color:#f6f6f4;font-family:Archivo;font-stretch:82%}
.photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 62%}
.crispcompress .logo{left:0;top:0;height:34px;padding:0 11px 0 20px;background:#0d0d0d;font-size:15px;font-weight:650}
.crispcompress .logo svg{height:17px}
.thread{position:absolute;left:0;right:0;top:86px;height:1.6px;background:#fff}
.ring{position:absolute;left:252px;top:86px;width:25px}
.tag{position:absolute;right:0;top:87.6px;padding:6px 11px 8px;background:#0d0d0d;font-size:12px;text-align:right;transform:translateY(-100%)}
.tag b{display:block;font-size:22px;line-height:1.05;font-weight:650}
.crispcompress h1{left:0;bottom:0;font-weight:650;font-size:23px;line-height:1;letter-spacing:-.01em}
.crispcompress h1 span{display:inline-block;background:#0d0d0d;padding:6px 11px 6px 20px}
.crispcompress h1 span:last-child{padding-bottom:16px}
.heedok{background:#0a0b0d;color:#fff;font-family:Geist}
.heedok h1{font-weight:560;letter-spacing:-.04em;font-size:25px;line-height:1.04;bottom:40px}
.note{position:absolute;left:20px;bottom:16px;font-size:13px;line-height:1.2;color:#b4b4b4}
.h{position:absolute;width:236px;left:202px;top:-32px}
/* On a phone the tile is about 140 px wide: the picture and the name, nothing else. */
.mobile h1,.mobile .tag{display:none}
.mobile .logo{left:16px;top:auto;bottom:16px;height:20px;font-size:21px}
.mobile.openmacapps .logo{height:21px}
.mobile .deck{width:126px;left:41px;top:4px}
.mobile.crispcompress .logo{left:0;bottom:0;height:44px;padding:0 14px 0 16px;font-size:20px}
.mobile.crispcompress .logo svg{height:20px}
.mobile .thread{top:62px}.mobile .ring{left:120px;top:62px;width:34px}
.mobile .h{width:176px;left:52px;top:-50px}
.mobile.heedok .logo{bottom:38px}
.mobile .note{left:16px;bottom:13px;font-size:16px}
`;

for (const [name, body] of Object.entries(posters))
  for (const size of Object.keys(sizes) as Size[]) {
    const [w, h] = sizes[size];
    const page = `${out}/${name}-${size}.html`;
    writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>${css}</style><body class="${name} ${size}" style="--w:${w}px;--h:${h}px">${body(size)}`);
    await Bun.$`${chrome} --headless=new --hide-scrollbars --allow-file-access-from-files --force-device-scale-factor=2.5 --window-size=${w},${h} --virtual-time-budget=4000 --screenshot=${out}/${name}-${size}.png ${`file://${page}`}`.quiet();
  }
