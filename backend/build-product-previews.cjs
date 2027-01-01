'use strict';

// Offline only. Run node backend/build-product-previews.cjs config.json [output-root].
// Supply approved renders, with all source paths relative to config.json.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '..');
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function caption(value, field) {
  if (typeof value !== 'string' || !value.trim() || value.length > 160 || /[\u0000-\u001f\u007f]/u.test(value)) {
    throw Error('Expected a short, single-line ' + field);
  }
  return value.trim().replace(/\s+/g, ' ');
}

function build(configPath, output, tmp) {
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const {id, hero, detail, views} = config;
  if (typeof id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw Error('Invalid product ID');
  if (!Array.isArray(views) || views.length !== 3) throw Error('Provide exactly three labeled model views');
  const inputs = [{label:'Three-quarter',file:hero}, {label:'Detail',file:detail}, ...views];
  const labels = inputs.map(v => caption(v.label, 'view label'));
  const keys = labels.map(s => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''));
  if (new Set(keys).size !== 5 || keys.some(k => !/\p{L}/u.test(k))) throw Error('Use five distinct, descriptive view labels');
  const run = (cmd, args, input) => execFileSync(cmd, args, {
    cwd:tmp, input, stdio:'pipe', timeout:90000, encoding:'utf8',
    env:{...process.env, MAGICK_THREAD_LIMIT:'2'}
  });
  const spec = {id, views:[], files:{}};
  const pixels = new Set();
  // Only decode local raster data. Neither filenames nor user-provided markup enter the SVG.
  const ratios = inputs.map(({file}, i) => {
    if (typeof file !== 'string' || !file || path.isAbsolute(file)) throw Error('Expected a relative local path for ' + labels[i]);
    const source = path.resolve(path.dirname(configPath), file);
    const stat = fs.statSync(source);
    const format = {'.png':'png','.jpg':'jpeg','.jpeg':'jpeg','.webp':'webp'}[path.extname(file).toLowerCase()];
    if (!format || !stat.isFile() || stat.size > 100*1024*1024) throw Error('Expected a local PNG, JPEG or WebP for ' + labels[i]);
    const bytes = fs.readFileSync(source);
    const sha256 = digest(bytes);
    if (spec.views.some(v => v.sha256 === sha256)) throw Error('Duplicate source for ' + labels[i]);
    const [w,h,signature] = run('magick', ['-limit','memory','256MiB','-limit','disk','1GiB',format+':-[0]',
      '-auto-orient','-colorspace','sRGB','-strip','-depth','8','-resize','3000x3000>',
      '-write','png32:'+i+'.png','-format','%w %h %#','info:'], bytes).trim().split(' ');
    if (!signature || pixels.has(signature)) throw Error('Duplicate or missing image for ' + labels[i]);
    pixels.add(signature);
    spec.views.push({label:labels[i], sha256});
    return w/h;
  });

  const svg = (w,h,body) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" font-family="Inter" fill="#153b35"><rect width="100%" height="100%" fill="white"/>${body}</svg>`;
  const image = (i,x,y,w,h) => `<image xlink:href="${i}.png" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid ${i === 1 ? 'slice' : 'meet'}"/>`;
  const titles = [];
  function text(value,x,y,size,width,anchor='start',weight=700) {
    const key = 'label'+titles.length;
    titles.push({key,value,width,size});
    return `<text id="${key}" font-size="${size}" x="${x}" y="${y}" text-anchor="${anchor}" font-weight="${weight}">${escape(value)}</text>`;
  }
  // Only the close-up fills its frame. Preserve every edge of the four full views.
  function composition(x,y,width,topHeight,gap,rowY,rowHeight,rowGap,labeled) {
    const main = Math.max(width*0.58, Math.min(width*0.74, ratios[0]*topHeight));
    let body = image(0,x,y,main,topHeight) + image(1,x+main+gap,y,width-main-gap,topHeight);
    const weights = ratios.slice(2).map(r => Math.min(3.5, Math.max(0.85, r)));
    const total = weights.reduce((a,b) => a+b);
    for (const [i,weight] of weights.entries()) {
      const w = (width-2*rowGap)*weight/total;
      body += image(i+2,x,rowY,w,rowHeight);
      if (labeled) body += text(labels[i+2],x+w/2,1274,35,w+rowGap-16,'middle');
      x += w+rowGap;
    }
    return body;
  }
  const logo = fs.readFileSync(path.join(root,'dds-logo.svg'),'utf8').replace(/^[\s\S]*?<\/title>/,'').replace('</svg>','');
  const field = name => caption(config[name],name);
  const content = '<g transform="translate(64 39) scale(.61)">'+logo+'</g>'+
    text((field('category')+' / '+field('room')).toUpperCase(),1736,88,31,1210,'end')+
    '<path d="M64 150H1736" stroke="#93a5a1" stroke-width="2"/>'+
    text(field('name'),64,232,54,1672)+composition(64,282,1672,624,20,966,260,48,true)+
    '<path d="M64 1356H1736" stroke="#acc844" stroke-width="4"/>'+
    text(field('dimensions'),64,1433,37,730)+text(field('material'),1736,1433,36,892,'end',400);
  let plate = svg(1800,1500,content);
  // Measure using the actual installed font. Never ship overlapping or clipped captions.
  fs.writeFileSync(path.join(tmp,'plate.svg'),plate);
  const bounds = new Map(run('inkscape',['plate.svg','--query-all']).trim().split('\n').map(line => {
    const [key,,,width] = line.split(',');
    return [key, Number(width)];
  }));
  for (const {key,value,width,size} of titles) {
    const fitted = Math.min(size, Math.floor(size*(width-8)/bounds.get(key)));
    if (!(fitted >= 22)) throw Error('Shorten the caption “'+value+'” to fit the preview');
    plate = plate.replace(`id="${key}" font-size="${size}"`, `id="${key}" font-size="${fitted}"`);
  }
  const share = svg(1200,630,composition(0,0,1200,437,8,460,148,46,false));
  function render(name, markup, dest) {
    fs.writeFileSync(path.join(tmp,name+'.svg'),markup);
    run('inkscape',[name+'.svg','-o',name+'.png']);
    run('magick',[name+'.png','-sampling-factor','4:4:4','-strip','-quality','92',dest]);
  }
  // Finish the entire set in scratch before replacing any project files.
  const card = 'backend/cards/'+id+'-reference.jpg';
  const social = 'social/'+id+'.jpg';
  const files = [card,social];
  for (const dir of ['backend/cards','backend/tiles','backend/preview-specs','social']) {
    fs.mkdirSync(path.join(tmp,dir),{recursive:true});
  }
  render('plate',plate,card);
  render('share',share,social);
  for (const w of [192,336,512,672]) {
    const size = w+'x'+Math.round(w*5/6);
    const tile = 'backend/tiles/'+id+'-'+size+'.webp';
    run('magick',['plate.png','-resize',size,'-strip','-quality','87',tile]);
    files.push(tile);
  }
  for (const file of files) spec.files[file] = digest(fs.readFileSync(path.join(tmp,file)));
  const manifest = 'backend/preview-specs/'+id+'.json';
  fs.writeFileSync(path.join(tmp,manifest),JSON.stringify(spec,null,2)+'\n');
  for (const file of [...files,manifest]) {
    fs.mkdirSync(path.dirname(path.join(output,file)),{recursive:true});
    fs.copyFileSync(path.join(tmp,file),path.join(output,file));
  }
  console.log('Built five views and six preview assets for '+id+' in '+output);
}

if (require.main === module) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'dds-previews-'));
  try {
    if (process.argv.length < 3 || process.argv.length > 4) throw Error('Usage: node backend/build-product-previews.cjs config.json [output-root]');
    build(path.resolve(process.argv[2]),path.resolve(process.argv[3] || root),tmp);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    fs.rmSync(tmp,{recursive:true,force:true});
  }
}
