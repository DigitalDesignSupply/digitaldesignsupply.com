'use strict';

const path = '/compare-3d-furniture';
const heading = 'Compare Digital Design Supply, 3dsky and TurboSquid';
const title = 'Digital Design Supply vs 3dsky vs TurboSquid | 3D Furniture';
const description = 'Compare three Chesterfield armchairs by price, 3D file format, transparent PNG views, scaled CAD drawings and licence terms for client work.';

const css = `
.compare a{text-underline-offset:3px}
.compare h1{font-size:clamp(30px,4vw,44px);text-wrap:balance}
.compare h2{line-height:1.2;margin:32px 0 10px}
.compare .intro{font-size:clamp(16px,1.6vw,18px);max-width:78ch}
.compare table{width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;line-height:1.5;border:1px solid var(--line);border-radius:10px;overflow:hidden}
.compare th,.compare td{text-align:left;vertical-align:top;padding:16px;overflow-wrap:anywhere}
.compare thead th{background:var(--teal);color:white;font-size:16px}
.compare thead th:first-child{width:18%}
.compare tbody th{background:var(--paper)}
.compare tbody tr+tr>*{border-top:1px solid var(--line)}
.compare td+td{border-left:1px solid var(--line)}
.compare .vendor{display:none}
.compare .price{display:block;font-size:22px;color:var(--teal);font-weight:750}
.compare .sheets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.compare .sheets a{display:block;font-weight:650}
.compare .sheets img{display:block;width:100%;height:auto;margin-bottom:6px;border:1px solid var(--line);border-radius:8px}
.compare .sheets a:hover img{border-color:var(--teal)}
.compare details{border-top:1px solid var(--line)}
.compare summary{cursor:pointer;font-size:16px;font-weight:700;padding:14px 0;color:var(--teal)}
.compare details p{max-width:80ch;margin-top:0}
@media(max-width:850px){
 .compare table,.compare tbody,.compare tr,.compare tbody th,.compare td{display:block}
 .compare thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 .compare tbody th{background:var(--teal);color:white;font-size:17px}
 .compare th,.compare td{padding:12px 15px}
 .compare td+td{border-left:0;border-top:1px solid var(--line)}
 .compare .vendor{display:block;color:var(--teal);font-weight:700;margin-bottom:3px}
 .compare .price{display:inline;font-size:inherit}
}
@media(max-width:600px){
 .compare .sheets{grid-template-columns:1fr}
 .compare .sheets a{display:flex;align-items:center;gap:14px}
 .compare .sheets img{width:40%;margin:0}
}`;

// Marketplace details refer to the linked listings. The DDS licence is in
// START HERE.txt in Chestnut_Chesterfield_Armchair_DDS.zip.
function render({chair, chairPath, price, setPrice, previews, escape}) {
  const vendors = ['Digital Design Supply', '3dsky', 'TurboSquid'];
  const rows = [
    ['One chair for a rendering',
      `<strong class="price">${price}</strong> for the <a href="${escape(chairPath)}">${escape(chair.name)}</a> pack.`,
      '<strong class="price">$7</strong> for the <a href="https://3dsky.org/3dmodels/show/chesterfield_armchair_8">Chesterfield armchair</a> (one PRO credit). New orders have a <a href="https://3dsky.org/faq/165/show">$14 minimum</a>.',
      '<strong class="price">$9</strong> for <a href="https://www.turbosquid.com/3d-models/obj-armchair-4-chesterfield/860114">Armchair 4 leather Chesterfield</a> with the Standard licence.'],
    ['3D files',
      'SketchUp (SKP), Blender (BLEND), FBX, OBJ with MTL and GLB. STL and 3MF for printing.',
      '3ds Max 2016 (V-Ray or Corona) and OBJ.',
      'Blender 2.79 (Cycles), OBJ, FBX, OpenUSD and glTF.'],
    ['Add a mood board, plan and elevation',
      `<strong>${price} total.</strong> The pack includes seven transparent PNGs and one DXF with six views at 1:1 in inches.`,
      '<strong>One $7 credit plus your time.</strong> The listing doesn’t mention transparent PNGs or a DXF. Allow time to make both.',
      '<strong>$9 plus your time.</strong> Plan to export the PNGs and draft the CAD views yourself. Neither is listed.'],
    ['Licence for client work',
      'The pack’s START HERE.txt says “Use these assets in your design projects and presentations. Do not redistribute or resell the source files.”',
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
    <nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/3d-furniture">3D furniture models</a></nav>
    <h1>Digital Design Supply vs 3dsky vs TurboSquid</h1>
    <p class="intro">Your client picked a Chesterfield armchair. A single 3D model may be enough for the rendering. If you also need the chair on a mood board, in plan and in elevation, a coordinated pack gives you matching views from the same model.</p>
    <h2 id="chairs">Three Chesterfield armchairs</h2>
    <p>We checked the prices (USD) and file lists for three different chairs in the same style on <time datetime="2026-12-28">December 28, 2026</time>.</p>
    <table aria-labelledby="chairs">
      <thead><tr><th scope="col">What you need</th>${vendors.map(v => `<th scope="col">${v}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([label, ...cells]) => `<tr><th scope="row">${label}</th>${cells.map((html,i) =>
        `<td><span class="vendor" aria-hidden="true">${vendors[i]}</span>${html}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>
    <p>Prices and formats vary by listing. If you just need seating for a 3ds Max scene, 3dsky also lists a <a href="https://3dsky.org/3dmodels/show/divan_i_krieslo_chesterfield">free Chesterfield sofa and armchair</a> in 3ds Max and FBX.</p>
    <h2>One armchair from mood board to ground plan</h2>
    <p>Open the preview sheets for the <a href="${escape(chairPath)}">${escape(chair.name)}</a> to compare the model, transparent views and CAD linework.</p>
    <div class="sheets">${sheets.map(([label, url]) =>
      `<a href="${escape(url)}"><img src="${escape(url)}" alt="${escape(chair.name)} — ${escape(label)}" width="1800" height="1500" loading="lazy">${escape(label)}</a>`).join('')}</div>
    <h2>Frequently asked questions</h2>
    ${questions.map(([q,a]) => `<details><summary>${escape(q)}</summary><p>${escape(a)}</p></details>`).join('')}
  </article>`;
  return {body, schema};
}

module.exports = {path, heading, title, description, css, render};
