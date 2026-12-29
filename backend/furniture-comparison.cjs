'use strict';

const path = '/compare-3d-furniture';
const heading = 'Compare Digital Design Supply, 3dsky and TurboSquid';
const title = 'Digital Design Supply vs 3dsky vs TurboSquid | 3D Furniture';
const description = 'Compare three Chesterfield armchairs by price and included files. Check SKP, BLEND, FBX, OBJ, scaled DXF drawings and transparent PNG views for each listing.';
const warehouse = {
  path: '/3d-warehouse-vs-coordinated-furniture-packs',
  heading: '3D Warehouse vs coordinated furniture packs',
  title: '3D Warehouse vs coordinated furniture packs | DDS',
  description: 'When is a free SketchUp model enough? Compare a 3D Warehouse download with a chair pack that includes a Blender model, transparent PNGs and a scaled DXF.',
  render: renderWarehouse
};

const css = `
.compare a{text-underline-offset:3px}
.compare h1{font-size:clamp(30px,4vw,40px);text-wrap:balance}
.compare h2{line-height:1.2;margin:32px 0 10px}
.compare .intro{font-size:clamp(16px,1.6vw,18px);max-width:78ch}
.compare table{width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;line-height:1.5;border:1px solid var(--line);border-radius:10px;overflow:hidden}
.compare th,.compare td{text-align:left;vertical-align:top;padding:16px;overflow-wrap:anywhere}
.compare thead th{background:var(--teal);color:white;font-size:16px}
.compare .details thead th:first-child{width:18%}
.compare tbody th{background:var(--paper)}
.compare tbody tr+tr>*{border-top:1px solid var(--line)}
.compare td+td{border-left:1px solid var(--line)}
.compare .vendor{display:none}
.compare .formats th,.compare .formats td{padding:10px 14px}
.compare .formats td,.compare .formats thead th:not(:first-child){text-align:center}
.compare .formats tbody th span{font-weight:400;display:block;font-size:13px}
.compare .formats thead a{color:inherit}
.compare .formats .short{display:none}
.compare .formats strong{color:var(--teal)}
.compare .formats tr:first-child td{font-size:21px;font-weight:750;color:var(--teal)}
.compare .note{font-size:14px}
.compare .related{margin:24px 0 0;padding-top:16px;border-top:1px solid var(--line);font-weight:650}
.compare .example{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.compare figure{margin:0}
.compare figure img{display:block;width:100%;height:auto;border-radius:8px;margin-bottom:8px}
.compare .sheets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.compare .sheets a{display:block;font-weight:650}
.compare .sheets img{display:block;width:100%;height:auto;margin-bottom:6px;border:1px solid var(--line);border-radius:8px}
.compare .sheets a:hover img{border-color:var(--teal)}
.compare details{border-top:1px solid var(--line)}
.compare summary{cursor:pointer;font-size:16px;font-weight:700;padding:14px 0;color:var(--teal)}
.compare details p{max-width:80ch;margin-top:0}
@media(max-width:850px){
 .compare .details,.compare .details :is(tbody,tr,tbody th,td){display:block}
 .compare .details thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 .compare .details tbody th{background:var(--teal);color:white;font-size:17px}
 .compare .details :is(th,td){padding:12px 15px}
 .compare .details td+td{border-left:0;border-top:1px solid var(--line)}
 .compare .vendor{display:block;color:var(--teal);font-weight:700;margin-bottom:3px}
 .compare .formats th,.compare .formats td{padding:10px 6px}
}
@media(max-width:600px){
 .compare .formats th,.compare .formats td{padding:10px 3px;font-size:13px;line-height:1.3}
 .compare .formats th:first-child{width:21%;padding-left:7px}
 .compare .formats thead th:last-child{width:30%}
 .compare .formats tbody th span,.compare .formats .long{display:none}
 .compare .formats .short{display:inline;font:inherit}
 .compare .formats tr:first-child td{font-size:16px}
 .compare .example{grid-template-columns:1fr}
 .compare .sheets{grid-template-columns:1fr}
 .compare .sheets a{display:flex;align-items:center;gap:14px}
 .compare .sheets img{width:40%;margin:0}
}
@media(max-width:355px){
 .compare .formats th,.compare .formats td{font-size:12px;padding-inline:2px}
 .compare .formats th:first-child{padding-left:4px}
}`;

const breadcrumb = '<nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/3d-furniture">3D furniture models</a></nav>';

function detailTable(labelId, vendors, rows) {
  return `<table class="details" aria-labelledby="${labelId}">
    <thead><tr><th scope="col">What you need</th>${vendors.map(v => `<th scope="col">${v}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([label, ...cells]) => `<tr><th scope="row">${label}</th>${cells.map((html,i) =>
      `<td><span class="vendor" aria-hidden="true">${vendors[i]}</span>${html}</td>`).join('')}</tr>`).join('')}</tbody>
  </table>`;
}

function formatTable(listings) {
  const types = [
    ['SKP', 'SketchUp'], ['BLEND', 'Blender'], ['FBX', '3D model'],
    ['OBJ', '3D model'], ['DXF', 'Scaled CAD views'], ['PNG', 'Transparent views']
  ];
  return `<table class="formats" aria-labelledby="chairs">
    <thead><tr><th scope="col">File</th>${listings.map(({vendor, short, url}) =>
      `<th scope="col"><a href="${url}" aria-label="${vendor} chair listing">${short ? `<span class="long">${vendor}</span><span class="short">${short}</span>` : vendor}</a></th>`).join('')}</tr></thead>
    <tbody>
      <tr><th scope="row">Price<span>USD</span></th>${listings.map(l => `<td>${l.price}</td>`).join('')}</tr>
      ${types.map(([format, use]) => `<tr><th scope="row">${format}<span>${use}</span></th>${listings.map(l =>
        `<td>${l.formats.includes(format) ? '<strong>Yes</strong>' : 'Not listed'}</td>`).join('')}</tr>`).join('')}
    </tbody>
  </table>`;
}

// Marketplace prices and formats describe only the two linked listings.
function render({chair, chairPath, price, setPrice, previews, formats, skp, escape}) {
  const listings = [
    {vendor:'Digital Design Supply', short:'DDS', price, formats, url:escape(chairPath)},
    {vendor:'3dsky', price:'$7', formats:['OBJ'], url:'https://3dsky.org/3dmodels/show/chesterfield_armchair_8'},
    {vendor:'TurboSquid', price:'$9', formats:['BLEND','FBX','OBJ'], url:'https://www.turbosquid.com/3d-models/obj-armchair-4-chesterfield/860114'}
  ];
  const rows = [
    ['One chair for a rendering',
      `The <a href="${listings[0].url}">${escape(chair.name)}</a> pack includes SketchUp ${skp} and Blender files, plus materials for the OBJ. You also get GLB, STL and 3MF.`,
      `The <a href="${listings[1].url}">Chesterfield armchair</a> comes with a 3ds Max 2016 scene for V-Ray or Corona and an OBJ.`,
      `<a href="${listings[2].url}">Armchair 4 leather Chesterfield</a> includes a Blender 2.79 file for Cycles, plus OBJ, FBX, OpenUSD and glTF.`],
    ['Mood board, plan and elevation',
      `The ${price} pack includes seven transparent PNGs and one DXF with six views drawn full size in inches.`,
      'Import the OBJ or open the Max scene to make your own transparent views and CAD linework.',
      'Use the Blender model to render a cutout and make the plan and elevations you need.'],
    ['Licence for client work',
      'The <a href="/licence-and-refunds">DDS licence</a> lets you share finished plans, elevations and renderings with clients. Keep the source files with the purchaser.',
      '<a href="https://3dsky.org/faq/115/show">3dsky’s royalty-free licence</a> covers finished 2D renderings. Clients need their own licence to use the 3D model commercially.',
      '<a href="https://www.turbosquid.com/licensing">Standard</a> covers client renderings. Each client receiving the model files needs a licence. The <a href="https://www.turbosquid.com/turbosquid-license-tiers">Small Business upgrade</a> adds $99 and is optional.']
  ];
  const questions = [
    ['When is a single 3D model enough?',
      'If you just need to drop a chair into a scene for a rendering, look for a model that works in your software. If you need other views later, you can set up the cameras and draft the linework yourself.'],
    ['Which chair can I open directly in SketchUp or Blender?',
      'The Digital Design Supply pack includes both SKP and BLEND. The TurboSquid chair includes a native Blender file. The 3dsky chair lists 3ds Max and OBJ, so you’ll need to import or convert a file for SketchUp or Blender.'],
    ['Which view goes on my ground plan?',
      'Use the top view in the DXF for the chair’s footprint and the front or side view for an elevation. In this pack, one drawing unit equals one inch. Check the chair’s 40-inch width after import.'],
    ['Is a coordinated pack the same as a furniture set?',
      `A pack gives you the same piece in several formats. The ${price} armchair pack covers one chair. The ${setPrice} Chestnut Chesterfield set includes three packs for the armchair, loveseat and sofa.`]
  ];
  const schema = {
    '@context':'https://schema.org', '@type':'FAQPage',
    mainEntity:questions.map(([name, text]) => ({
      '@type':'Question', name, acceptedAnswer:{'@type':'Answer', text}
    }))
  };

  const sheets = [['Three-quarter view', chair.image], ...previews];
  const body = `<article class="panel compare">
    ${breadcrumb}
    <h1>${heading}</h1>
    <p class="intro">A coordinated furniture pack is a 3D model bundled with matching images or drawings of the same piece. All three Chesterfield armchairs come with a 3D model. Only the ${price} Digital Design Supply pack lists both transparent PNGs for your mood board and a scaled DXF for your ground plan.</p>
    <h2 id="chairs">Price and file formats</h2>
    <p>We checked these three listings on <time datetime="2026-12-28">December 28, 2026</time>. Prices are in USD and vary by listing.</p>
    ${formatTable(listings)}
    <p class="note">“Not listed” means the seller doesn’t name that file for this chair. PNG means a transparent view of the chair. Preview images and texture maps don’t count.</p>
    <p>The 3dsky chair costs <a href="https://3dsky.org/credits-and-subscription">one $7 credit</a>. If you’re buying credits or ordering through the cart, the <a href="https://3dsky.org/faq/165/show">minimum purchase is $14</a>. The TurboSquid price includes the Standard licence.</p>
    <h2 id="listings">What each price covers</h2>
    ${detailTable('listings', listings.map(l => l.vendor), rows)}
    <h2>One armchair from mood board to ground plan</h2>
    <p>Open the preview sheets for the <a href="${escape(chairPath)}">${escape(chair.name)}</a> to compare the model, transparent views and CAD linework.</p>
    <div class="sheets">${sheets.map(([label, url]) =>
      `<a href="${escape(url)}"><img src="${escape(url)}" alt="${escape(chair.name)} — ${escape(label)}" width="1800" height="1500" loading="lazy">${escape(label)}</a>`).join('')}</div>
    <h2>Frequently asked questions</h2>
    ${questions.map(([q,a]) => `<details><summary>${escape(q)}</summary><p>${escape(a)}</p></details>`).join('')}
    <p class="related"><a href="${warehouse.path}">${warehouse.heading}</a></p>
  </article>`;
  return {body, schema};
}

function renderWarehouse({chair, chairPath, price, skp, escape}) {
  const rows = [
    ['Price for one chair',
      '<strong>$0</strong> for a SketchUp model. Browse <a href="https://sketchup.trimble.com/en/products/3d-warehouse">3D Warehouse</a> and <a href="https://help.sketchup.com/en/3d-warehouse/managing-your-3d-warehouse-profile">sign in with a Trimble ID</a> to download.',
      `<strong>${price}</strong> for the <a href="${escape(chairPath)}">${escape(chair.name)}</a> pack. The model, transparent images and CAD drawing come from the same geometry.`],
    ['3D scene',
      'Choose a <a href="https://help.sketchup.com/en/3d-warehouse/downloading-model-file-formats">SketchUp version</a> you can open. Check the units and polygon count in Model Info before adding the chair to your scene.',
      `Open the SKP in SketchUp ${skp} or the BLEND file in Blender. The pack also includes FBX, OBJ with MTL, and GLB.`],
    ['Mood board',
      'If you only have the model, set the camera angle and <a href="https://help.sketchup.com/en/sketchup/importing-and-exporting-image-files">export a PNG with a transparent background</a>.',
      'Use one of the seven transparent PNGs. The three-quarter view shows the rolled arms and the depth of the seat.'],
    ['Ground plan and elevations',
      'Set the camera to Parallel Projection. Choose Top for the plan and Front for the elevation. If your software supports <a href="https://help.sketchup.com/en/sketchup/importing-and-exporting-cad-files">DXF export</a>, export each view at full scale.',
      'Import the DXF in inches. It contains six views at 1:1, including the plan, front and both sides.']
  ];
  const body = `<article class="panel compare">
    ${breadcrumb}
    <h1>${warehouse.heading}</h1>
    <p class="intro">3D Warehouse is a library of 3D models for SketchUp. A coordinated furniture pack is a download that pairs a model with matching files, such as a cutout for your mood board and a scaled plan and elevation of the same chair.</p>
    <h2 id="downloads">Which files will you need to make?</h2>
    <p>3D Warehouse downloads vary. This example compares a SketchUp model on its own with the ${price} Chestnut Chesterfield Armchair pack.</p>
    ${detailTable('downloads', ['3D Warehouse', 'Digital Design Supply'], rows)}
    <h2>Will the chair fit beside the lamp table?</h2>
    <p>In <a href="/#reading-room">the reading room</a>, we turned the chair 25° toward the window. To check the clearance on the ground plan, rotate the top view by the same angle and measure from the outside of the rolled arm to the table.</p>
    <div class="example">
      <figure>
        <a href="/promo/reading-room-render.webp"><img src="/promo/reading-room-render.webp" width="1600" height="1200" loading="lazy" alt="The Chesterfield angled toward the window beside a round lamp table."></a>
        <figcaption><strong>Rendering.</strong> The arm projects past the seat cushion. Use the full width when you lay out the room.</figcaption>
      </figure>
      <figure>
        <a href="/promo/reading-room-cad.webp"><img src="/promo/reading-room-cad.webp" width="1600" height="1200" loading="lazy" alt="Sheet F-01 shows the chair in plan and front elevation with dimensions in inches."></a>
        <figcaption><strong>Drawing.</strong> Check the scale after import. The chair measures 40″ across the arms, 32″ deep and 27″ high.</figcaption>
      </figure>
    </div>
    <p>If you already have a model that fits and can export the views you need, keep it. If you’d have to draw the chair from scratch, <a href="${escape(chairPath)}">check the views in the ${price} pack</a>. The download covers the chair only.</p>
    <p class="related"><a href="${path}">${heading}</a></p>
  </article>`;
  return {body};
}

module.exports = {path, heading, title, description, css, render, warehouse};
