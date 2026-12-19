// Draws the README artwork.
//   node art/build.mjs                      hero, cards, toolkit, links, end slate -> assets/
//   node art/build.mjs signal days.json dir contribution blocks                    -> dir/
// art/scenes holds the animated footage (right half of each card) and the toolkit icons.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import assert from 'node:assert';

const root = new URL('../', import.meta.url);
const scene = name => readFileSync(new URL('art/scenes/' + name + '.svg', root), 'utf8').replaceAll('\r', '');
const font = scene('tradedesk').match(/@font-face\s*{[^}]*}/)[0];
const HOT = '#f5953d', INK = '#f4f4f6', DIM = '#a2a8b3', LINE = '#282c34';
// Golden hour: the one accent family, light to dusk.
const SUN = ['#ffb454', '#ff8a4c', '#ff6570', '#f0568f', '#c070f0'];
const sunset = (id, extra = '') => `<linearGradient id="${id}" ${extra}>${SUN.map((c, i) => `<stop offset="${i / 4}" stop-color="${c}"/>`).join('')}</linearGradient>`;

const svg = (w, h, css, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<style>${font} text{font-family:Jakarta,system-ui,sans-serif;fill:${INK}} .m{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-weight:700} .d{fill:${DIM}} .h{fill:${HOT}} ${css} @media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
${body}
</svg>
`;
const corners = (x, y, w, h, l) =>
  `M${x} ${y + l}V${y}h${l}M${x + w - l} ${y}h${l}v${l}M${x + w} ${y + h - l}v${l}h${-l}M${x + l} ${y + h}h${-l}v${-l}`;
const text = (x, y, size, weight, s, cls = '', extra = '') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" class="${cls}" ${extra}>${s}</text>`;
const end = 'text-anchor="end"', mid = 'text-anchor="middle"';
// One surface for everything below the hero.
const surface = (w, h, body) => `<defs><clipPath id="fr"><rect width="${w}" height="${h}" rx="16"/></clipPath></defs>
<g clip-path="url(#fr)"><rect width="${w}" height="${h}" fill="#0e1014"/>${body}</g><rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="15.5" fill="none" stroke="${LINE}"/>`;

// Single-stroke handwriting: [advance, strokes], baseline at 0, x-height 10. Drawn, not set, so it can write itself.
const HAND = {
  E: [12.5, 'M9-19C5-18.6 2-18.4.5-18.5L1 0C4 .3 7 0 10-.8M.8-9.5L7.5-10'],
  D: [16, 'M1-18.5L1.3 0M-1-18C8-20.5 14-15 13-8.5C12-2 6 .5 0 0'],
  T: [10.5, 'M-1-18C4-18.8 9-18.8 13.5-19M6.2-18.5L6.8 0'],
  n: [9.5, 'M0-10L.3 0M.2-6C2-10 6.5-11.5 6.8-6L7.2 0'],
  g: [10, 'M7-9C3-12-.5-8 .3-4C1 .5 5.5-.5 7-5M7.2-10C7.6-3 8 3 6.5 6.5C5 9.5 1 8.5 0 6'],
  i: [4, 'M.5-10L1 0M.4-14.5L.7-14'],
  e: [9.5, 'M.5-5C4-5 8-6.5 7-9C5.5-12 0-10 .2-4.5C.5 .8 5.5 1 8-2'],
  r: [7, 'M0-10L.5 0M.3-6C1.5-9 3.5-10.5 6-9.8'],
  v: [9.5, 'M0-10L3.8 0L8-10.5'],
  l: [4, 'M.8-20C.5-12 .6-5 1.2 0'],
  o: [10.5, 'M4.5-10C0-10.5-1-1 3.5 0C8.5 .8 9.5-9.5 4.2-10'],
  p: [10.5, 'M0-10L.6 9M.2-6C2-11 8-11.5 8-5.5C8 0 3 1.5 .5-1.5'],
  a: [10.5, 'M7-8.5C4-12-.5-8.5 .3-4C1 1 6-.5 7-6M7.2-10C7-5 7.3-1.5 9 0'],
  '?': [10, 'M0-15C1-21 9-20.5 8.5-15C8-11 4-11 4.2-6M4.3-.8L4.6-.2'],
};
const handwrite = (x, y, scale, word, delay) => {
  let dx = 0;
  return `<g transform="translate(${x} ${y}) scale(${scale})">` + [...word].map((ch, i) => {
    const [adv, d] = HAND[ch], at = dx;
    dx += adv;
    return `<path class="ink" pathLength="1" style="animation-delay:${(delay + i * .06).toFixed(2)}s" transform="translate(${at.toFixed(1)} ${[0, -.7, .4, -.3][i % 4]}) rotate(${[-2, 1.5, -1, 2][i % 4]})" d="${d}"/>`;
  }).join('') + '</g>';
};

function hero() {
  const panel = (x, y, w, h, body) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="14" fill="#1a1d24" stroke="#343943"/>${body}</g>`;
  const check = (y, done, s) => `<rect x="20" y="${y - 14}" width="16" height="16" rx="4" fill="${done ? HOT : 'none'}" stroke="${done ? HOT : DIM}" stroke-width="1.5"/>${done ? `<path d="M24 ${y - 6}l3 4 6-8" fill="none" stroke="#1a1d24" stroke-width="2.2"/>` : ''}${text(48, y, 17, 600, s, done ? 'd' : '')}`;
  const toast = panel(868, 92, 262, 84, `<rect x="18" y="22" width="40" height="40" rx="10" fill="#ff5b2e"/><path d="M26 51l8-9 6 5 10-14" fill="none" stroke="#fff" stroke-width="3"/>` + text(74, 39, 17, 700, 'TradeDesk') + text(74, 62, 15, 500, 'Dashboard updated', 'd'));
  const terminal = panel(70, 446, 300, 84, '<circle cx="22" cy="22" r="5" fill="#4a4f5a"/><circle cx="38" cy="22" r="5" fill="#4a4f5a"/><circle cx="54" cy="22" r="5" fill="#4a4f5a"/>' + text(20, 59, 17, 700, '<tspan class="d">$</tspan> npm run dev', 'm') + `<rect class="cur" x="162" y="44" width="9" height="19" fill="${INK}"/>`);
  const todo = panel(942, 388, 188, 120, check(38, 1, 'Design') + check(67, 1, 'Build') + check(96, 0, 'Sharpen'));
  const note = `<g transform="translate(40 78) rotate(-5) scale(.92)"><rect width="178" height="164" fill="#ffd45e"/><path d="M178 164h-32l32-28z" fill="#d99f2b"/><g fill="none" stroke="#33200a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${handwrite(18, 50, 1.5, 'Engineer?', 1.5)}${handwrite(18, 95, 1.5, 'Developer?', 2)}${handwrite(18, 140, 1.5, 'Traveler?', 2.5)}</g></g>`;
  const name = (color, dx) => text(600 + dx, 320, 84, 800, 'IRFAN SYAHMI', '', `${mid} textLength="640" lengthAdjust="spacing" style="fill:${color}"`);
  // Focus pulls from the notification to the note, then settles on the name. Everything else stays soft.
  const css = `
.cur{animation:cur 1.2s steps(1) infinite}@keyframes cur{50%{opacity:0}}.rec{animation:cur 2s steps(1) infinite}
.ink{stroke-dasharray:1 2;animation:ink .35s ease-out both}@keyframes ink{from{stroke-dashoffset:1;opacity:0}1%{opacity:1}to{stroke-dashoffset:0}}
.s1,.s2,.f1,.f2,.nb{opacity:0}.s1{animation:p1 5s both}.b1{animation:q1 5s both}.s2{animation:p2 5s both}.b2{animation:q2 5s both}
.f1{animation:p1 5s both}.f2{animation:p2 5s both}.note{animation:note 5s both}
.n{animation:n 5s both}.nb{animation:nb 5s both}.w{animation:w 5.6s both}.v{animation:w 5s both}
.fn{transform-origin:600px 292px;animation:fn 5s both}.mark{animation:mark 5s both}
@keyframes p1{0%,6%{opacity:0}14%,28%{opacity:1}36%,to{opacity:0}}@keyframes q1{0%,6%{opacity:1}14%,28%{opacity:0}36%,to{opacity:1}}
@keyframes p2{0%,34%{opacity:0}42%,58%{opacity:1}66%,to{opacity:0}}@keyframes q2{0%,34%{opacity:1}42%,to{opacity:0}}
@keyframes note{0%,34%{opacity:0}42%,62%{opacity:1}80%,to{opacity:.92}}
@keyframes n{0%,64%{opacity:0}78%,to{opacity:1}}@keyframes nb{0%,64%{opacity:.5}78%,to{opacity:0}}@keyframes w{0%,74%{opacity:0}to{opacity:1}}
@keyframes fn{0%,60%{opacity:0;transform:scale(1.12)}68%{opacity:1;transform:scale(1.07)}78%{transform:scale(.985)}84%,to{opacity:1;transform:none}}
@keyframes mark{0%{transform:translateX(-200px)}20%{transform:translateX(-120px)}36%{transform:translateX(-170px)}56%{transform:translateX(-60px)}78%,to{transform:none}}`;
  const ticks = Array.from({ length: 21 }, (_, i) => `M${500 + i * 10} 574v${i % 5 ? -6 : -11}`).join('');
  return svg(1200, 600, css, `<defs><clipPath id="fr"><rect width="1200" height="600" rx="16"/></clipPath>
<filter id="soft" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="5"/></filter><filter id="far" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
${sunset('sun')}<radialGradient id="glow"><stop stop-color="#6b2f2a" stop-opacity=".9"/><stop offset=".5" stop-color="#3a1a38" stop-opacity=".6"/><stop offset="1" stop-color="#0d0f13" stop-opacity="0"/></radialGradient>
<radialGradient id="vig" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(600 292) scale(690 400)"><stop offset=".42" stop-color="#050608" stop-opacity="0"/><stop offset=".78" stop-color="#050608" stop-opacity=".55"/><stop offset="1" stop-color="#050608" stop-opacity=".92"/></radialGradient></defs>
<g clip-path="url(#fr)"><rect width="1200" height="600" fill="#0d0f13"/><ellipse cx="600" cy="292" rx="560" ry="290" fill="url(#glow)"/>
<g filter="url(#far)" opacity=".5"><circle cx="390" cy="130" r="46" fill="#f5953d"/><circle cx="850" cy="512" r="46" fill="${SUN[3]}"/><circle cx="1090" cy="290" r="40" fill="${SUN[4]}"/></g>
<g filter="url(#soft)" opacity=".75">${terminal}${todo}<g class="b1">${toast}</g><g class="b2" style="opacity:0">${note}</g></g>
<g class="s1">${toast}</g>
<rect class="v" width="1200" height="600" fill="url(#vig)"/><g class="note" opacity=".92">${note}</g>
<g class="nb" filter="url(#far)">${name(INK, 0)}</g><g class="n">${name('#37c3e6', -1.8)}${name('#ff4b5c', 1.8)}${name('#fff', 0)}</g>
<g fill="none" stroke-width="3"><path class="f1" d="${corners(852, 76, 294, 116, 18)}" stroke="${INK}"/><path class="f2" d="${corners(26, 48, 206, 192, 18)}" stroke="${INK}"/><path class="fn" stroke-width="4" d="${corners(240, 234, 720, 116, 30)}" stroke="url(#sun)"/></g>
<g class="w">${text(600, 200, 26, 500, "Hi there, I'm", '', mid)}${text(600, 402, 26, 700, 'Student &amp; builder, based in Malaysia', '', mid)}${text(600, 438, 21, 500, 'I design calm, useful web apps and things you can hold', 'd', mid)}</g>
<circle class="rec" cx="38" cy="38" r="6" fill="#ff4b3e"/>${text(54, 44, 16, 700, 'REC', 'm')}${text(1162, 44, 16, 700, '@ifanshmy', 'm d', end)}
<path d="${ticks}" stroke="${DIM}" stroke-width="1.5" opacity=".7"/><path class="mark" d="M700 561l-6-9h12z" fill="${HOT}"/>
</g>`);
}

const plain = s => s.replace(/<[^>]*>/g, '').trim();
const all = (s, cls) => [...s.matchAll(new RegExp(`<text class="${cls}"[^>]*>(.*?)</text>`, 'g'))].map(m => plain(m[1]));

// The scene files keep their own text and motion; only the housing and colours change here.
// Two comets gliding round the border: soft gradient discs on a path, no blur filter, so every frame is cheap to draw.
const LAP = 12;
const ring = (w, h) => {
  const box = (i, r) => `M${i + r} ${i}H${w - i - r}A${r} ${r} 0 0 1 ${w - i} ${i + r}V${h - i - r}A${r} ${r} 0 0 1 ${w - i - r} ${h - i}H${i + r}A${r} ${r} 0 0 1 ${i} ${h - i - r}V${i + r}A${r} ${r} 0 0 1 ${i + r} ${i}Z`;
  // back: how far behind the head, as a share of the lap. Negative delays place it; offset-distance holds it there for reduced motion.
  const disc = (r, fill, opacity, back) => [0, .5].map(side => {
    const at = (side + .2 - back + 1) % 1;
    return `<circle class="orb" r="${r}" fill="url(#o${fill})" opacity="${opacity.toFixed(2)}" style="offset-distance:${(at * 100).toFixed(2)}%;animation-delay:${(-at * LAP).toFixed(3)}s"/>`;
  }).join('');
  const tail = Array.from({ length: 12 }, (_, i) => 11 - i).map(i => disc(62 - i * 2, Math.min(4, Math.floor(i / 2.4)), (1 - i / 12) ** 1.3, i * .0115)).join('');
  return {
    css: `.orb{offset-path:path('${box(1.5, 14.5)}');offset-rotate:0deg;animation:orb ${LAP}s linear infinite}@keyframes orb{from{offset-distance:0%}to{offset-distance:100%}}`,
    body: `<defs>${sunset('sun')}${[...SUN, '#fff3dc'].map((c, i) => `<radialGradient id="o${i}"><stop stop-color="${c}"/><stop offset=".35" stop-color="${c}" stop-opacity=".62"/><stop offset=".7" stop-color="${c}" stop-opacity=".14"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}<clipPath id="rim"><path clip-rule="evenodd" d="${box(0, 16)}${box(3, 13)}"/></clipPath></defs>
<g clip-path="url(#fr)">${disc(120, 3, .2, .09)}${disc(130, 2, .26, .045)}${disc(110, 1, .34, 0)}</g>
<path d="${box(1, 15)}" fill="none" stroke="url(#sun)" stroke-width="1.5" stroke-opacity=".35"/><g clip-path="url(#rim)">${tail}${disc(34, 5, 1, 0)}</g>`,
  };
};

function card(name, hue, lit) {
  const s = scene(name), accent = s.match(/\.u {[^}]*fill: (#\w+)/g).pop().match(/#\w+/)[0];
  const tint = x => x.replaceAll(accent, hue);
  const css = tint(s.match(/<style>([\s\S]*?)<\/style>/)[1].replace(/@font-face[^}]*}/, '').replace(/ text {[^}]*}/, '')).replace(/fill: #6b727e/g, `fill: ${DIM}`);
  const defs = tint(s.match(/<defs>[\s\S]*?<\/defs>/)[0]);
  const [left, right] = s.split('<g transform="translate(792 0)">');
  assert(right, name + ': unexpected scene layout');
  const footage = tint(right.replace(/<\/svg>\s*$/, ''));
  const [p1, p2] = all(left, 'p');
  return svg(1200, 252, css + (lit ? ring(1200, 252).css : ''), defs + surface(1200, 252, `<rect x="752" width="448" height="252" fill="#13161b"/><g transform="translate(792 4)">${footage}
${text(40, 78, 44, 800, all(left, 't')[0], '', 'letter-spacing="-1.2"')}${text(712, 74, 15, 600, all(left, 'tag').join(' &#160;&#160;&#160; '), 'd', end)}
${text(40, 124, 20.5, 500, p1, 'd')}${text(40, 153, 20.5, 500, p2, 'd')}${text(40, 208, 17, 700, all(left, 'u')[0], '', `style="fill:${hue}"`)}`) + (lit ? ring(1200, 252).body : ''));
}

function toolkit() {
  const body = scene('toolkit').match(/<rect x="\.5"[^>]*\/>([\s\S]*)<\/svg>/)[1]
    .replace(/<rect width="76" height="76"[^>]*\/>/g, '<rect width="76" height="76" rx="16" fill="#1a1d24"/>');
  assert(body.includes('class="tile"'), 'toolkit: no tiles found');
  let row = 0;
  const tinted = body.replace(/<text class="gt"/g, m => `${m} style="fill:${SUN[row++ % 5]}"`);
  return svg(1200, 944, `.gt{font-size:15px;font-weight:700}.gs{font-size:15px;font-weight:500;fill:${DIM}}.nm{font-size:14px;font-weight:600}.sb{font-size:11px;fill:${DIM}}`, surface(1200, 944, tinted));
}

// Brand marks from Simple Icons (CC0).
const link = (label, w, color, mark) => svg(w, 48, '', `<defs><linearGradient id="ig" y1="1" x2="1" y2="0"><stop stop-color="#feda75"/><stop offset=".3" stop-color="#fa7e1e"/><stop offset=".6" stop-color="#d62976"/><stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs><rect x=".5" y=".5" width="${w - 1}" height="47" rx="23.5" fill="#1a1d24" stroke="#3a3f4a"/><circle cx="24" cy="24" r="17" fill="${color}"/><path transform="translate(15 15) scale(.75)" d="${mark}" fill="#fff"/>${text(51, 30, 17, 700, label)}`);

// Section divider: a comet with a sunset tail on a hairline rail.
function line() {
  return svg(1200, 28, '.c{animation:c 7s cubic-bezier(.5,0,.4,1) infinite}.c2{animation-delay:-3.5s;opacity:.45}@keyframes c{from{transform:translateX(-620px)}to{transform:translateX(1240px)}}',
    `<defs><linearGradient id="t"><stop stop-color="${SUN[4]}" stop-opacity="0"/><stop offset=".3" stop-color="${SUN[4]}" stop-opacity=".7"/><stop offset=".6" stop-color="${SUN[3]}"/><stop offset=".85" stop-color="${SUN[1]}"/><stop offset="1" stop-color="${SUN[0]}"/></linearGradient><linearGradient id="r"><stop stop-color="#8b919c" stop-opacity="0"/><stop offset=".5" stop-color="#8b919c" stop-opacity=".35"/><stop offset="1" stop-color="#8b919c" stop-opacity="0"/></linearGradient><filter id="g" x="-10%" y="-500%" width="120%" height="1100%"><feGaussianBlur stdDeviation="4"/></filter></defs>
<rect y="13.5" width="1200" height="1" fill="url(#r)"/>
${['c', 'c c2'].map(c => `<g class="${c}"><path d="M0 14L600 11.5a2.5 2.5 0 0 1 0 5z" fill="url(#t)" filter="url(#g)" opacity=".8"/><path d="M0 14L600 12.3a1.7 1.7 0 0 1 0 3.4z" fill="url(#t)"/><circle cx="601" cy="14" r="3.5" fill="#fff3dc"/></g>`).join('')}`);
}

// Closing shot: a golden-hour landscape built from single pixels, with light rippling out from the sun.
function closing() {
  const cols = 50, rows = 15, sunAt = [37, 8.4];
  const sky = ['#17102b', '#1d1233', '#26153d', '#331a48', '#461f53', '#5f275e', '#7e3067', '#a13b6c', '#c64a6e', '#e65f69', '#f97a58', '#ff9a50', '#ffb454', '#ffc76a', '#ffd98a'];
  const far = x => 11.5 - 1.8 * Math.sin(x / 5.5 + .6) - 1.1 * Math.sin(x / 2.3);
  const near = x => 13 - 1.6 * Math.sin(x / 7 + 3.6) - .7 * Math.sin(x / 1.9 + 1);
  let cells = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const dist = Math.hypot(c - sunAt[0], r - sunAt[1]);
    const land = r >= near(c) ? '#120b1c' : r >= far(c) ? '#3b1a45' : '';
    const fill = land || (dist < 3.3 ? '#fff0c2' : dist < 4.3 ? '#ffd98a' : sky[r]);
    cells += `<rect x="${c * 24 + 1}" y="${r * 24 + 1}" width="22" height="22" rx="4" fill="${fill}"${land || dist < 4.3 ? "" : ` class="px" style="animation-delay:${(dist * .13 - 7).toFixed(1)}s"`}/>`;
  }
  const px = (pts, fill) => pts.map(([x, y]) => `<rect x="${x * 8}" y="${y * 8}" width="7" height="7" rx="1.5" fill="${fill}"/>`).join('');
  const plane = px([[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [2, 2], [1, 3]], '#fff') + px([[-3, 1], [-6, 1], [-9, 1]], '#ffffff88');
  return svg(1200, 360, `.px{animation:px 5s ease-in-out infinite}@keyframes px{0%,60%,to{opacity:1}30%{opacity:.72}}.fly{animation:fly 16s linear infinite}@keyframes fly{from{transform:translate(-80px,66px)}to{transform:translate(1300px,14px)}}`,
    `<defs><clipPath id="fr"><rect width="1200" height="360" rx="16"/></clipPath><linearGradient id="sh"><stop stop-color="#120b20" stop-opacity=".94"/><stop offset=".3" stop-color="#120b20" stop-opacity=".72"/><stop offset=".62" stop-color="#120b20" stop-opacity="0"/></linearGradient></defs>
<g clip-path="url(#fr)"><rect width="1200" height="360" fill="#0c0814"/>${cells}<rect width="1200" height="360" fill="url(#sh)"/><g class="fly">${plane}</g>
${text(64, 172, 62, 800, 'Thanks for', '', 'letter-spacing="-2"')}${text(64, 238, 62, 800, 'stopping by.', '', 'letter-spacing="-2"')}${text(66, 286, 25, 600, 'Every pixel, considered.', '', 'style="fill:#ffdca8"')}</g>`);
}

// A run is a stretch of back-to-back days with at least one contribution.
function stats(days) {
  const runs = [];
  days.forEach((d, i) => {
    if (!d.count) return;
    if (i && days[i - 1].count) { const r = runs.at(-1); r.end = i; r.sum += d.count; }
    else runs.push({ start: i, end: i, sum: d.count });
  });
  return {
    total: days.reduce((s, d) => s + d.count, 0),
    active: days.filter(d => d.count).length,
    streak: Math.max(0, ...runs.map(r => r.end - r.start + 1)),
    best: runs.sort((x, y) => y.sum - x.sum)[0],
  };
}
assert.deepEqual(stats([0, 2, 3, 0, 9, 0].map(count => ({ count }))),
  { total: 14, active: 3, streak: 2, best: { start: 4, end: 4, sum: 9 } });
assert.equal(stats([{ count: 0 }]).best, undefined);

// Pixel monster, 8px cells. B body, S shade, L belly, O back crystals, H horn, W/K eye, T tooth, M mouth.
const MONSTER = `
................H...H.......
................HH..HH......
...............BBBBBBBB.....
..............BBBBBBBBBB....
............O.BBBBBWKBBBBB..
............OOBBBBBWKBBBBBB.
.............OBBBBBBBBBBBBB.
..........O..BBBBBBBBBBBBB..
..........OO.BBBBBBMTMTM....
...........OOBBBBBB.........
.......O....SBBBBBB.........
.......OO..SBBBBLLLB........
........OOOSBBBLLLLLB.......
.....O...SBBBBBLLLLLBBB.....
.....OO..SBBBBLLLLLLBBBB....
......OOSSBBBBLLLLLLB.BB....
.......SSBBBBBLLLLLLB.......
...O..SSBBBBBBLLLLLLB.......
...OOSSBBBBBBBLLLLLLB.......
....SSSBBBBBBBBLLLLBB.......
.O.SSS.SBBBBBBBBBBBBB.......
.OSSS...SBBBBB..BBBBB.......
SSS.....SBBBB....BBBB.......
S.......SBBBBB...BBBBB......`.trim().split('\n');
const monster = () => {
  const fill = { B: '#6d5cc0', S: '#4a3d8f', L: '#ffd3a1', H: '#ffe9c4', W: '#fff', K: '#1a0b26', T: '#fff', M: '#3a1230' };
  const cell = (x, y, color, extra = '') => `<rect x="${x * 8}" y="${y * 8}" width="7.4" height="7.4" rx="1.5" fill="${color}" ${extra}/>`;
  const body = MONSTER.map((row, y) => [...row].map((ch, x) => ch === '.' ? '' : ch === 'O'
    ? cell(x, y, SUN[Math.min(4, Math.floor(y / 4.5))]) + cell(x, y, '#fff6dc', `class="crystal" style="animation-delay:${(-y * .04 - 11).toFixed(2)}s"`)
    : cell(x, y, fill[ch])).join('')).join('');
  const jaw = [17, 18, 19, 20, 21, 22, 23].map(x => cell(x, 9, '#5d4daa')).join('');
  return `<g class="hop">${body}<g class="jaw">${jaw}</g><g class="lid">${cell(19, 4, fill.B)}${cell(20, 4, fill.B)}${cell(19, 5, fill.S)}${cell(20, 5, fill.S)}</g></g>`;
};

// Pixel jet facing left, 5px cells, with a contrail behind it.
const jet = () => {
  const fill = { G: '#dfe3f2', D: '#8f95ba', C: SUN[0], R: SUN[2], F: '#fff6dc' };
  const rows = ['.........RR.', '........GGR.', '..CCGGGGGGG.', 'GGGGGGGGGGGF', '....DDDDD...', '......DDDD..'];
  return `<rect x="62" y="15.5" width="150" height="3" rx="1.5" fill="url(#trail)"/>` + rows.map((row, y) => [...row].map((ch, x) => ch === '.' ? ''
    : `<rect x="${x * 5}" y="${y * 5}" width="4.6" height="4.6" rx="1" fill="${fill[ch]}"/>`).join('')).join('');
};
const burst = (x, y, cls) => `<g transform="translate(${x} ${y})"><circle class="boom ${cls}" r="52" fill="url(#spark)"/>` + Array.from({ length: 12 }, (_, i) => {
  const angle = i / 12 * 2 * Math.PI + .3, r = 52 + i * 17 % 34;
  return `<rect class="bit ${cls}" style="--x:${(Math.cos(angle) * r).toFixed(0)}px;--y:${(Math.sin(angle) * r).toFixed(0)}px" x="-5" y="-5" width="9" height="9" rx="1.5" fill="${['#fff6dc', SUN[0], SUN[2]][i % 3]}"/>`;
}).join('') + '</g>';

// The last weeks as solid blocks on an isometric plate, one per active day, under attack by a monster.
function signal(days) {
  const WEEKS = 8, tw = 44, th = 19, a = tw - 3, c = th - 1.4;
  const s = stats(days), b = s.best, n = b && b.end - b.start + 1, plural = (v, w) => v === 1 ? w : w + 's';
  const firstSunday = days.length - 1 - new Date(days.at(-1).date).getUTCDay() - (WEEKS - 1) * 7;
  const cells = days.slice(firstSunday).map((d, k) => ({ ...d, i: firstSunday + k, w: Math.floor(k / 7), d: k % 7 }));
  const max = Math.max(1, ...cells.map(d => d.count));
  const at = p => `translate(${760 + (p.w - p.d) * tw} ${186 + (p.w + p.d) * th})`;
  const tile = `M0 ${-c}L${a} 0L0 ${c}L${-a} 0z`;
  const plate = cells.map(p => `<path transform="${at(p)}" d="${tile}" fill="#231a38" stroke="#3a2c56"/>`).join('');
  const months = cells.filter(p => p.d === 6 && p.date.slice(8) <= '07').map(p =>
    `<g transform="${at(p)}">${text(-34, 38, 16, 600, new Date(p.date).toLocaleString('en', { month: 'short', timeZone: 'UTC' }), '', mid + ' style="fill:#c9c2d8"')}</g>`).join('');
  // The beam turns from 64 to 12 degrees around the mouth between 51% and 66% of the loop; each block falls as it passes.
  const LOOP = 12, mouth = [592, 142];
  const hit = p => {
    const angle = Math.atan2(186 + (p.w + p.d) * th - mouth[1], 760 + (p.w - p.d) * tw - mouth[0]) * 180 / Math.PI;
    return LOOP * (.51 + .15 * Math.min(1, Math.max(0, (64 - angle) / 52)));
  };
  // Back to front. Each block slides through a clip that ends at its own footprint, so it sinks into the plate undistorted.
  const blocks = cells.filter(p => p.count).sort((p, q) => p.w + p.d - q.w - q.d).map(p => {
    const h = +(10 + 150 * p.count / max).toFixed(1);
    const color = b && p.i >= b.start && p.i <= b.end ? SUN[0] : SUN[Math.min(4, 1 + Math.floor((1 - Math.sqrt(p.count / max)) * 5))];
    const wall = (side, shade) => { const d = `M${side * a} ${-h}L0 ${c - h}V${c}L${side * a} 0z`; return `<path d="${d}" fill="${color}"/><path d="${d}" fill="#1a0b26" opacity="${shade}"/>`; };
    return `<g transform="${at(p)}" clip-path="url(#ground)"><g class="block" style="--h:${h}px;animation-delay:${(hit(p) - 1.5 * LOOP).toFixed(2)}s">${wall(-1, .36)}${wall(1, .6)}<path transform="translate(0 ${-h})" d="${tile}" fill="${color}"/></g><ellipse class="flash" style="animation-delay:${(hit(p) - 1.5 * LOOP).toFixed(2)}s" cy="-8" rx="${a}" ry="26" fill="url(#spark)"/>${[-18, 14].map((x, k) => `<rect class="ember" style="--x:${k ? 16 : -12}px;animation-delay:${(hit(p) - 1.5 * LOOP + k * .12).toFixed(2)}s" x="${x}" y="-8" width="6" height="6" rx="1.2" fill="${color}"/>`).join('')}</g>`;
  }).join('');
  const big = (y, v, label, color = INK) => text(44, y, 46, 800, v, '', `letter-spacing="-1.5" style="fill:${color}"`) + text(44, y + 29, 18, 500, label, '', 'style="fill:#c9c2d8"');
  return svg(1200, 540, `.block{animation:block ${LOOP}s infinite both}@keyframes block{0%,50%{transform:none;animation-timing-function:cubic-bezier(.5,0,.9,.5)}56%,76%{transform:translateY(var(--h));animation-timing-function:cubic-bezier(.16,1,.3,1)}90%,to{transform:none}}
.flash{opacity:0;animation:flash ${LOOP}s infinite}@keyframes flash{0%,49%{opacity:0}51%{opacity:1}58%,to{opacity:0}}
.beam{opacity:0;animation:beam ${LOOP}s linear infinite}@keyframes beam{0%,50%{opacity:0;transform:rotate(64deg) scale(.5,.3)}51%{opacity:1;transform:rotate(64deg) scale(.6,1)}66%{opacity:1;transform:rotate(12deg) scale(1,1)}67.5%,to{opacity:0;transform:rotate(12deg) scale(1,.1)}}
.jaw{transform:translateY(-8px);animation:jaw ${LOOP}s infinite}@keyframes jaw{0%,44%,70%,to{transform:translateY(-8px)}48%,67%{transform:none}}
.crystal{opacity:0;animation:crystal ${LOOP}s infinite}@keyframes crystal{0%,30%{opacity:0}42%,64%{opacity:1}72%,to{opacity:0}}
.lid{opacity:0;animation:lid 4s steps(1) infinite}@keyframes lid{0%{opacity:0}94%{opacity:1}98%{opacity:0}}
.hop{animation:hop ${LOOP}s infinite}@keyframes hop{0%,10%,17%,22%,28%,36%,76%,84%,to{transform:none}5%,25%,32%{transform:translateY(-3px)}14.5%,19.5%{transform:translate(-7px,1px)}46%{transform:translate(-8px,0)}50%,66%{transform:translate(4px,2px)}80%,88%{transform:translateY(-12px)}}
.jet{animation:jet ${LOOP}s linear infinite both}.jet2{animation-name:jet2;animation-delay:.5s}@keyframes jet{0%{transform:translate(1260px,62px)}14%{transform:translate(640px,52px)}16%{transform:translate(550px,28px) rotate(16deg)}20%{transform:translate(370px,-70px) rotate(30deg)}20.01%,72%{transform:translate(330px,-90px) scaleX(-1) rotate(-20deg)}77%{transform:translate(600px,30px) scaleX(-1) rotate(-8deg)}79%{transform:translate(700px,44px) scaleX(-1)}90%,to{transform:translate(1500px,20px) scaleX(-1)}}
@keyframes jet2{0%{transform:translate(1260px,62px)}10%{transform:translate(817px,55px)}15%{transform:translate(620px,-10px) rotate(22deg)}20%{transform:translate(400px,-130px) rotate(30deg)}20.01%,72%{transform:translate(330px,-90px) scaleX(-1) rotate(-20deg)}77%{transform:translate(600px,30px) scaleX(-1) rotate(-8deg)}79%{transform:translate(700px,44px) scaleX(-1)}90%,to{transform:translate(1500px,20px) scaleX(-1)}}
.shot{opacity:0;animation:shot ${LOOP}s linear infinite}.s2{animation-name:shot2}@keyframes shot{0%,7.9%{opacity:0;transform:translate(905px,78px) rotate(-14deg)}8%{opacity:1;transform:translate(905px,78px) rotate(-14deg)}14%{opacity:1;transform:translate(545px,168px) rotate(-14deg)}14.1%,to{opacity:0;transform:translate(545px,168px) rotate(-14deg)}}@keyframes shot2{0%,12.9%{opacity:0;transform:translate(880px,112px) rotate(-17deg)}13%{opacity:1;transform:translate(880px,112px) rotate(-17deg)}19%{opacity:1;transform:translate(530px,219px) rotate(-17deg)}19.1%,to{opacity:0;transform:translate(530px,219px) rotate(-17deg)}}
.boom{opacity:0;animation:boom ${LOOP}s infinite}.bit{opacity:0;animation:bit ${LOOP}s infinite}.b2{animation-delay:.6s}@keyframes boom{0%,13.9%{opacity:0;transform:scale(.3)}14.2%{opacity:1;transform:scale(1.2)}19%,to{opacity:0;transform:scale(1.6)}}@keyframes bit{0%,13.9%{opacity:0;transform:none}14%{opacity:1;transform:none;animation-timing-function:cubic-bezier(.1,.8,.4,1)}20%,to{opacity:0;transform:translate(var(--x),var(--y)) rotate(90deg)}}
.ember{opacity:0;animation:ember ${LOOP}s infinite}@keyframes ember{0%,50%{opacity:0;transform:none}51%{opacity:1;transform:none;animation-timing-function:ease-out}64%,to{opacity:0;transform:translate(var(--x),-74px) rotate(140deg)}}
.ring{opacity:0;animation:ring ${LOOP}s infinite}@keyframes ring{0%,49.5%{opacity:0;transform:scale(.1)}50%{opacity:.9;transform:scale(.1);animation-timing-function:ease-out}60%,to{opacity:0;transform:scale(1)}}
.shake{animation:shake ${LOOP}s linear infinite}@keyframes shake{0%,51%,67%,to{transform:none}53%,57%,61%,65%{transform:translate(2px,-1px)}55%,59%,63%{transform:translate(-2px,1px)}}
.charge{opacity:0;animation:charge ${LOOP}s infinite}@keyframes charge{0%,36%{opacity:0;transform:scale(.2)}50%,65%{opacity:1;transform:none}69%,to{opacity:0;transform:scale(.4)}}`,
    surface(1200, 540, `<defs><radialGradient id="bg" gradientUnits="userSpaceOnUse" cx="800" cy="320" r="640"><stop stop-color="#4a2058"/><stop offset=".5" stop-color="#1d1233"/><stop offset="1" stop-color="#0e0b1a"/></radialGradient><clipPath id="ground"><path d="M${-a} -400H${a}V0L0 ${c}L${-a} 0z"/></clipPath><radialGradient id="spark"><stop stop-color="#fff6dc"/><stop offset=".4" stop-color="${SUN[0]}" stop-opacity=".8"/><stop offset="1" stop-color="${SUN[3]}" stop-opacity="0"/></radialGradient><linearGradient id="trail"><stop stop-color="#fff6dc" stop-opacity=".7"/><stop offset="1" stop-color="${SUN[3]}" stop-opacity="0"/></linearGradient><linearGradient id="ray" gradientUnits="userSpaceOnUse" x1="0" x2="480" y1="0" y2="0"><stop stop-color="#fff6dc"/><stop offset=".35" stop-color="${SUN[0]}"/><stop offset=".75" stop-color="${SUN[3]}" stop-opacity=".85"/><stop offset="1" stop-color="${SUN[4]}" stop-opacity="0"/></linearGradient></defs>
<rect width="1200" height="540" fill="url(#bg)"/><ellipse cx="510" cy="170" rx="190" ry="150" fill="url(#spark)" opacity=".1"/><g transform="translate(400 72)">${monster()}</g><g class="jet">${jet()}</g><g class="jet jet2"><g transform="translate(34 32) scale(.82)">${jet()}</g></g>${['shot', 'shot s2'].map(c => `<g class="${c}"><rect x="12" y="-2" width="90" height="4" rx="2" fill="url(#trail)"/><rect y="-3.5" width="15" height="7" rx="2" fill="#fff"/></g>`).join('')}${burst(545, 168, '')}${burst(530, 219, 'b2')}<g class="shake">${plate}${months}${blocks}</g><g transform="translate(${mouth})"><g class="beam"><path d="M0-6L480-30V30L0 6z" fill="url(#ray)" opacity=".55"/><path d="M0-4L480-11V11L0 4z" fill="url(#ray)"/></g><circle class="ring" r="70" fill="none" stroke="${SUN[0]}" stroke-width="4"/><circle class="charge" r="24" fill="url(#spark)"/></g>
${big(84, s.total, plural(s.total, 'contribution') + ' in the last year')}${big(196, s.active, 'active ' + plural(s.active, 'day'))}${big(308, s.streak, 'days, longest streak')}${b ? big(420, b.sum, `in the busiest run, ${n} ${plural(n, 'day')}`, SUN[0]) : ''}
${text(1156, 506, 17, 500, `Last ${WEEKS} weeks. One block per active day, taller means busier.`, 'd', end)}`));
}
{
  const sample = Array.from({ length: 365 }, (_, i) => ({ date: new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10), count: i > 359 ? 2 : 0 }));
  assert.equal(signal(sample).match(/class="block"/g).length, 5);
}

const [mode, input, out] = process.argv.slice(2);
if (mode === 'signal') {
  const days = JSON.parse(readFileSync(input, 'utf8')).slice(-365);
  assert(days.length === 365 && days.every(d => d.date && Number.isInteger(d.count)), 'expected 365 days of contributions');
  mkdirSync(out, { recursive: true });
  writeFileSync(out + '/signal.svg', signal(days));
} else {
  mkdirSync(new URL('assets/', root), { recursive: true });
  const save = (name, s) => writeFileSync(new URL('assets/' + name + '.svg', root), s);
  save('hero', hero());
  ['tradedesk', 'cnc', 'fuzzy', 'mudo', 'abb'].forEach((n, i) => save(n, card(n, [SUN[1], SUN[0], SUN[2], SUN[3], SUN[4]][i], n === 'abb')));
  save('line', line());
  save('toolkit', toolkit());
  save('end', closing());
  save('link-linkedin', link('LinkedIn', 144, '#0a66c2', 'M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z'));
  save('link-instagram', link('Instagram', 156, 'url(#ig)', 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.95 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077'));
  save('link-email', link('Email', 116, '#ea4335', 'M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z'));
  save('link-whatsapp', link('WhatsApp', 156, '#1fa855', 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z'));
}
