'use strict';

const list = new Intl.ListFormat('en', {type: 'conjunction'});
const withArticle = name => /^the /i.test(name) ? name : 'The ' + name;
const productSubject = p => withArticle(p.name) + (p.id === 'gold' ? ' collection' : '');
const collectionSubject = heading => withArticle(heading) + (/\bcollection$/i.test(heading) ? '' : ' collection');

// Use only the formats, names and members in the public catalogue. A listing
// with kind "collection" can be a single product, including 2D-only artwork.
function productIntro(p, intro, formats, byId) {
  const start = productSubject(p) + ' is ';
  const summary = intro?.trim() || p.desc?.trim() || '';
  if (summary.startsWith(start)) return summary;
  if (summary.startsWith(p.name + ' is ')) return start + summary.slice(p.name.length + 4);
  const details = summary && summary !== p.name ? ' ' + summary : '';
  if (p.kind === 'bundle') {
    const members = (p.members || []).map(id => byId.get(id)?.name).filter(Boolean);
    const contents = members.length && members.length <= 3 && members.length === p.members.length
      ? ' that includes ' + list.format(members) : '';
    return start + 'a bundle of downloadable design assets' + contents + '.' + details;
  }
  if (formats.some(f => ['SKP', 'BLEND', 'OBJ', 'FBX', 'GLB', 'DAE'].includes(f))) {
    if (/^An? /i.test(summary) && !/^An? (?:3D|digital|downloadable)\b/i.test(summary)) {
      const object = summary[0].toLowerCase() + summary.slice(1);
      return start + 'a 3D model of ' + object + (/[.!?]$/.test(object) ? '' : '.');
    }
    return start + 'a 3D model for scene planning and visualization.' + details;
  }
  const types = formats.filter(f => ['SVG', 'PNG', 'JPG', 'DXF', 'DWG', 'PDF'].includes(f));
  return start + 'a downloadable design asset' +
    (types.length ? ' available in ' + list.format(types) + ' format' + (types.length > 1 ? 's' : '') : '') +
    '.' + details;
}

function collectionIntro(heading, items, custom) {
  if (custom?.trim()) return custom;
  const examples = items.slice(0, 2).map(p => p.name);
  return collectionSubject(heading) + ' is a library of downloadable design assets' +
    (examples.length ? ' including ' + list.format(examples) : '') + '.';
}

// Validate the first paragraph in <main>, not a later match, the page's
// metadata, or a product description in the embedded shop script.
function firstParagraph(route, html) {
  const main = (html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '')
    .replace(/<!--[^]*?-->|<(script|style|template)\b[^>]*>[^]*?<\/\1>/gi, '');
  const heading = /<h1\b[^>]*>[\s\S]*?<\/h1>/i.exec(main);
  const paragraph = /<p\b[^>]*>([\s\S]*?)<\/p>/i.exec(main);
  if (!heading || !paragraph || heading.index + heading[0].length > paragraph.index) {
    throw Error(route + ': expected the first paragraph after the main heading');
  }
  return paragraph[1].trim().replace(/\s+/g, ' ');
}

function readOpening(route, html, subject) {
  const text = firstParagraph(route, html);
  // Match the full escaped name so a period in "No. 4" or "21.5" is legal.
  const prefix = subject ? subject.replace(/\s+/g, ' ') + ' is ' : text.match(/^[^<.?!]+? is /)?.[0];
  const predicate = prefix && text.startsWith(prefix) ? text.slice(prefix.length) : '';
  if (!/^(?!is )[^<.?!\s][^<>?!]*?\.(?:\s|$)/.test(predicate) ||
      /\b(?:undefined|null|NaN)\b|\[object Object\]/.test(text)) {
    throw Error(route + ': missing or malformed opening definition for ' + (subject || 'this page'));
  }
  return text;
}

module.exports = {productSubject, productIntro, collectionSubject, collectionIntro, firstParagraph, readOpening};
