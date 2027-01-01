'use strict';
// Public product and bundle sheets only. No rendering or network calls at runtime.
const {readFileSync} = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const original = new Set(require('./legacy-preview-ids.json'));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const read = file => readFileSync(path.join(__dirname,'..',file));

function verifyPreview(id, load=read) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw Error('Invalid product ID');
  const raw = load('backend/preview-specs/'+id+'.json');
  const spec = JSON.parse(raw);
  const views = spec.views;
  if (spec.id!==id || !Array.isArray(views) || views.length!==5 ||
      views[0].label!=='Three-quarter' || views[1].label!=='Detail') {
    throw Error('Expected a three-quarter view, detail and three labeled model views');
  }
  const labels = views.map(v => String(v.label || '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,''));
  if (new Set(labels).size!==5 || labels.some(s => !/\p{L}/u.test(s)) ||
      new Set(views.map(v=>v.sha256)).size!==5 || views.some(v=>!/^[a-f0-9]{64}$/.test(v.sha256))) {
    throw Error('Use five distinct source views and labels');
  }
  const files = ['backend/cards/'+id+'-reference.jpg','social/'+id+'.jpg'];
  for (const w of [192,336,512,672]) files.push('backend/tiles/'+id+'-'+w+'x'+Math.round(w*5/6)+'.webp');
  for (const file of files) {
    const bytes = load(file);
    const valid = file.endsWith('.jpg') ? bytes[0]===255 && bytes[1]===216 :
      bytes.toString('ascii',0,4)==='RIFF' && bytes.toString('ascii',8,12)==='WEBP';
    if (!valid || digest(bytes)!==spec.files?.[file]) throw Error('Missing or outdated preview asset '+file);
  }
  return {revision:digest(raw).slice(0,12),labels:views.map(v=>v.label)};
}

// An incomplete addition is held back in isolation. The release tests still
// report every missing asset, even if a contributor skipped the local check.
function createPreviews(load=read) {
  const checked = new Map(), invalid = new Map(), errors = new Map();
  function get(id) {
    if (original.has(id)) return;
    if (!checked.has(id)) {
      try { checked.set(id,verifyPreview(id,load)); }
      catch (err) { invalid.set(id,err.message); checked.set(id,null); }
    }
    return checked.get(id);
  }
  function ready(item,cards) {
    if (!item.active || original.has(item.id)) return true;
    const {id,image}=item;
    if (!get(id)) { errors.set(id,invalid.get(id)); return false; }
    if (image!=='/preview/'+id+'-reference.jpg' || !cards.has(image)) {
      errors.set(id,'Register the generated reference JPG as the primary local preview');
      return false;
    }
    return true;
  }
  function check() {
    if (errors.size) throw Error('Rebuild the multi-view previews with backend/build-product-previews.cjs. See AGENTS.md.\n'+
      Array.from(errors,([id,msg])=>id+' — '+msg).join('\n'));
  }
  return {get,ready,check};
}
module.exports = {createPreviews,verifyPreview};
