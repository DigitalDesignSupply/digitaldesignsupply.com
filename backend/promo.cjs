'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {pipeline} = require('node:stream/promises');

const stages = [
  {
    id: 'board', title: 'Mood board',
    alt: 'The Chesterfield cutout with bottle green, oak, linen, faux leather and brass swatches.',
    caption: 'We used the transparent PNG to see how the chestnut upholstery would look against bottle green paneling.'
  },
  {
    id: 'model', title: '3D model',
    alt: 'Blender study with the chair highlighted in the corner between the window and the lamp table.',
    caption: 'In Blender, we turned the chair 25° toward the window and placed the lamp table just outside the rolled arm.'
  },
  {
    id: 'render', title: 'Rendering',
    alt: 'Window light falls across the tufted brown chair beside a brass lamp and a bookcase.',
    caption: 'We kept the chair in place and lit the scene. Light from the window picks out the button tufting and nailhead trim.'
  },
  {
    id: 'cad', title: 'Scaled CAD',
    alt: 'Sheet F-01 with the chair in plan and front elevation, dimensions and a scale bar in inches.',
    caption: 'We used the full-size DXF for the plan and front elevation. The chair is 40″ wide, 32″ deep and 27″ high.'
  }
];
const studyImages = stages.flatMap(({id}) => ['','-small'].map(size => 'reading-room-' + id + size + '.webp'));

// Only the public promo assets can be served by this route.
const assets = new Map();
for (const name of [...studyImages, 'dds-promo-tall.jpg', 'dds-promo-wide.jpg',
                    'dds-promo-tall.mp4', 'dds-promo-wide.mp4', 'dds-reel.mp4']) {
  const file = path.join(__dirname, '..', 'promo', name);
  assets.set('/promo/' + name, {file, size: fs.statSync(file).size,
    type: name.endsWith('.mp4') ? 'video/mp4' : name.endsWith('.webp') ? 'image/webp' : 'image/jpeg'});
}

async function serve(req, res, pathname, headers) {
  const asset = assets.get(pathname);
  if (!asset || !['GET', 'HEAD'].includes(req.method)) return false;
  const {file, size, type} = asset;
  const h = {...headers, 'Content-Type': type, 'Cache-Control': 'public, max-age=86400',
    'Accept-Ranges': 'bytes', 'Content-Length': size};
  let start = 0, end = size - 1, status = 200;
  const range = req.method === 'GET' && !req.headers['if-range'] &&
    /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (range && (range[1] || range[2])) {
    if (range[1]) {
      start = Number(range[1]);
      if (range[2]) end = Math.min(end, Number(range[2]));
    } else {
      start = Math.max(0, size - Number(range[2]));
    }
    if (start > end) {
      res.writeHead(416, {...headers, 'Content-Range': 'bytes */' + size}).end();
      return true;
    }
    status = 206;
    h['Content-Length'] = end - start + 1;
    h['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size;
  }
  res.writeHead(status, h);
  if (req.method === 'HEAD') res.end();
  else {
    try { await pipeline(fs.createReadStream(file, {start, end}), res); }
    catch (error) { if (!res.destroyed) throw error; }
  }
  return true;
}

const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const markup = read('promo.html'), css = read('promo.css'), script = read('promo.js');
const teaser = `
<div class="workflow" aria-label="The complete design workflow">
  <a href="#reading-room" class="study-link">
    <span><strong>See the reading room <span aria-hidden="true">↓</span></strong>
      <span class="study-summary">Follow one Chesterfield armchair from mood board to scaled drawing.</span>
    </span>
    ${stages.map(({id,title}) => `<span class="study-step"><img src="/promo/reading-room-${id}-small.webp"
      alt="" width="256" height="192">${title}</span>`).join('')}
  </a>
</div>`;
const study = `
<article class="shell study" id="reading-room" aria-labelledby="study-title" tabindex="-1">
  <div class="study-head">
    <div>
      <span class="study-credit">Designed in-house at Digital Design Supply</span>
      <h2 id="study-title">The reading room</h2>
      <p>We designed this corner around the Chestnut Chesterfield Armchair. The PNG, Blender model and CAD drawing all come from the same pack.</p>
    </div>
    <!--delivery-total-->
  </div>
  <div class="study-grid">
    ${stages.map(({id,title,alt,caption},i) => `<figure>
      <a class="study-image" href="/promo/reading-room-${id}.webp" data-stage="${title}" aria-label="Enlarge ${title}">
        <img loading="lazy" decoding="async" src="/promo/reading-room-${id}.webp" width="1600" height="1200" alt="${alt}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6M7 10h6m-3-3v6"/></svg>
      </a>
      <figcaption><h3><span>0${i+1}</span> ${title}</h3>${caption}</figcaption>
    </figure>`).join('')}
  </div>
  <div class="study-pack">
    <button type="button" class="btn dark" data-open="chestnut-chesterfield-armchair" aria-haspopup="dialog">View the armchair pack <span aria-hidden="true">→</span></button>
    <span>The download includes the chair files only.</span>
  </div>
</article>`;

function withDeliveries(html, count) {
  if (!Number.isSafeInteger(count) || count < 1) return html;
  return html.replace('<!--delivery-total-->', `<aside class="study-count">
    <strong>${count.toLocaleString('en-US')} asset${count === 1 ? '' : 's'} delivered</strong>
    Across the store, each downloaded file counts once per paid order.
  </aside>`);
}

function decorate(html) {
  return html
    .replace('</head>', () => '<style>' + css + '</style></head>')
    .replace('<!--home-promo-->', () => markup + teaser)
    .replace('<div class="shell about">', () => study + '<div class="shell about">')
    .replace('</body>', () => '<script>' + script + '</script></body>');
}
module.exports = {serve, decorate, withDeliveries};
