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
const homeStyle = read('home.css'), navigation = read('home.js');
const study = `
<article class="section shell study" id="reading-room" aria-labelledby="study-title" tabindex="-1">
  <div class="study-head">
    <div>
      <span class="study-credit">Designed in-house at Digital Design Supply</span>
      <h2 id="study-title">The reading room</h2>
      <p>We designed this corner around the Chestnut Chesterfield Armchair. The PNG, Blender model and CAD drawing all come from the same pack.</p>
    </div>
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
  return html.replace('<!--delivery-total-->', `<p class="shop-deliveries">
    <strong>${count.toLocaleString('en-US')} download${count === 1 ? '' : 's'} delivered</strong>
    <span>Each file counts once per paid order. Updated weekly.</span>
  </p>`);
}

// Keep the full product descriptions and preview sheets in the detail windows.
function compactBundleCards(html) {
  const summaries = {
    'chestnut-chesterfield-set': 'A tufted armchair, loveseat and three-seat sofa in chestnut.',
    'cement-track-arm-sofa-bundle': 'Five widths from a 62″ loveseat to a 105″ sofa.',
    'ash-dining-set': 'Two tables and two chairs. The 140 cm table uses DAE and DXF, without native SKP or DWG.',
    'eucalyptus-outdoor-dining-seating-set': 'A diamond-back armchair, bench and two dining tables.',
    'spool-201-202-outdoor-set': 'A woven lounge chair and matching two-seat sofa.'
  };
  return html
    .replace(/<article class="bundle">(<div class="bundle-art">[\s\S]*?<\/div>)<div class="bundle-copy">(<div class="eyebrow">[\s\S]*?<\/div>)(<h3>[\s\S]*?<\/h3>)/,
      (_, art, count, title) => '<article class="bundle" data-bundle="${esc(p.id)}"><div class="bundle-title">'+title+count+'</div>'+art+'<div class="bundle-copy">')
    .replace('<div class="bundle-art">', () =>
      '<button type="button" class="bundle-art" data-bundle="${esc(p.id)}" data-open="${esc(p.id)}" aria-label="View ${esc(p.name)} details">')
    .replace('</div><div class="bundle-copy">', '</button><div class="bundle-copy">')
    .replace('<p>${esc(p.desc)}</p>${fileCards[p.id]||""}<span class="price">', '<span class="price">')
    .replace('</span>${priceNote(p)}<button class="mini" data-open="${esc(p.id)}">View bundle</button>', () =>
      '</span><button class="mini" data-open="${esc(p.id)}">View bundle</button>'+
      '<details class="bundle-files"><summary>Included files and views</summary>'+
      '<p>${esc(('+JSON.stringify(summaries)+')[p.id]||p.desc)}</p>${priceNote(p)}${fileCards[p.id]||""}</details>');
}

function decorate(html) {
  return compactBundleCards(html)
    .replace('</head>', () => '<style>' + css + homeStyle + '</style></head>')
    .replace('<!--home-promo-->', () => markup)
    .replace('<!--reading-room-->', () => study)
    .replace('</body>', () => '<script>' + script + '</script><script>' + navigation + '</script></body>');
}
module.exports = {serve, decorate, withDeliveries};
