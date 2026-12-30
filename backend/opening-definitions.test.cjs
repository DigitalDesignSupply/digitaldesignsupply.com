'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {productIntro, collectionIntro, readOpening} = require('./opening-definitions.cjs');
const {verifyLive} = require('./check-openings.cjs');

const desk = {name: 'Oak Desk', kind: 'collection', desc: 'An oak desk with three drawers.'};
const lamp = {name: 'The Brass Lamp'};
const set = {name: 'Study Set', kind: 'bundle', members: ['desk', 'lamp']};
const members = new Map([['desk', desk], ['lamp', lamp]]);
const page = text => '<main><h1>Asset</h1><p>' + text + '</p></main>';

test('an item with no written definition uses the actual file types and description', () => {
  assert.equal(productIntro(desk, undefined, ['SKP']), 'The Oak Desk is a 3D model of an oak desk with three drawers.');
  assert.equal(productIntro(lamp, 'Use it on a desk.', ['SVG', 'PNG']),
    'The Brass Lamp is a downloadable design asset available in SVG and PNG formats. Use it on a desk.');
  assert.match(productIntro(lamp, '', []), /^The Brass Lamp is a downloadable design asset\.$/);
  const custom = 'The Oak Desk is a model of a small writing desk.';
  assert.equal(productIntro(desk, custom, ['SKP']), custom);
  assert.equal(productIntro(desk, custom.slice(4), ['SKP']), custom);
});

test('a new bundle uses public member names and a new collection needs no hand-written entry', () => {
  const intro = productIntro(set, '', ['SKP'], members);
  assert.equal(intro, 'The Study Set is a bundle of downloadable design assets that includes Oak Desk and The Brass Lamp.');
  assert.equal(collectionIntro('Writing Desks', [desk]),
    'The Writing Desks collection is a library of downloadable design assets including Oak Desk.');
  const custom = 'The Desks collection is a selection of writing furniture.';
  assert.equal(collectionIntro('Desks', [], custom), custom);
  assert.doesNotMatch(productIntro(set, '', [], new Map()), /undefined|desk|lamp/);
});

test('check the first paragraph and subject, allowing adjacent tags, escaped names and decimals', () => {
  const subject = 'The No. 5 Oak &amp; Ash Desk';
  const text = subject + ' is a 21.5-inch model.';
  assert.equal(readOpening('/desks', page(text), subject), text);
  for (const broken of [
    page('Browse the files.</p><p>' + text), page('The Chair is a model.'), page(subject + ' is undefined.'),
    page(subject + ' is .'), page(subject + ' is a 21.5-inch model'),
    '<main><p>' + text + '</p><h1>Desk</h1></main>', '<h1>Desk</h1><p>' + text + '</p>',
    '<main><h1>Desk</h1><!-- <p>' + text + '</p> --><p>Other.</p></main>'
  ]) assert.throws(() => readOpening('/desks', broken, subject), /desks/);
});

test('a release checks each new route, retries a transient response, rejects omissions, stale copy and changed revisions', async () => {
  const expected = new Map([
    ['/products/desk', productIntro(desk, '', ['SKP'])],
    ['/products/set', productIntro(set, '', [], members)],
    ['/desks', collectionIntro('Desks', [desk])]
  ]);
  const routes = [...expected.keys(), '/licence-and-refunds', '/custom-request'];
  let revision = 'new', stale = false, retry = true;
  const checked = new Set();
  const request = async (url, options) => {
    assert.equal(options.redirect, 'error');
    assert.match(options.headers['User-Agent'], /bot/i);
    const {origin, pathname} = new URL(url);
    assert.equal(origin, 'https://digitaldesignsupply.com');
    if (pathname === '/sitemap.xml') return new Response(routes.map(path => '<loc>' + origin + path + '</loc>').join(''));
    if (options.method === 'HEAD') return new Response(null, {headers: {'X-Catalogue-Revision': revision}});
    if (retry) { retry = false; return new Response(null, {status: 503}); }
    checked.add(pathname);
    return new Response(page(stale && pathname === '/products/set' ? 'Old copy.' : expected.get(pathname)));
  };
  const check = () => verifyLive(expected, 'new', request, async () => {});
  assert.equal(await check(), 3);
  assert.deepEqual(checked, new Set(expected.keys()));
  stale = true;
  await assert.rejects(check(), /products\/set/);
  stale = false;
  revision = 'other';
  await assert.rejects(check(), /Deployment changed/);
  routes.shift();
  await assert.rejects(check(), /Missing .*products\/desk/);
});
