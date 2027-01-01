'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {createPreviews,verifyPreview} = require('./product-previews.cjs');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const read = file => readFileSync(path.join(__dirname,'..',file));
const id = 'woven-rattan-outdoor-armchair';
const image = '/preview/'+id+'-reference.jpg';
const listing = {id,active:true,image};
const cards = new Set([image]);

test('both shop and share previews and all thumbnail widths match the five approved views',()=>{
  const index = createPreviews();
  assert.equal(index.ready(listing,cards),true);
  assert.equal(index.get(id).labels.length,5);
  assert.match(index.get(id).revision,/^[0-9a-f]{12}$/);
  assert.doesNotThrow(index.check);
});
test('new items and bundles cannot launch without a multi-view preview',()=>{
  const index = createPreviews(()=>{throw Error('No preview spec')});
  for(const kind of ['collection','bundle']) {
    assert.equal(index.ready({...listing,id:'new-'+kind,kind},cards),false);
  }
  assert.equal(index.ready({...listing,id:'carved-mango-wood-media-console-82'},cards),true);
  assert.equal(index.ready({...listing,id:'draft',active:false},cards),true);
  assert.throws(index.check,/new-collection.*\nnew-bundle/);
});
test('repeated sources, missing views, stale images and incorrect primary URLs are rejected',()=>{
  const mutate = fn => file => {
    if (!file.endsWith('.json')) return read(file);
    const spec = JSON.parse(read(file));
    fn(spec);
    return Buffer.from(JSON.stringify(spec));
  };
  assert.throws(()=>verifyPreview(id,mutate(m=>m.views.pop())),/three-quarter/);
  assert.throws(()=>verifyPreview(id,mutate(m=>{m.views[3].sha256=m.views[2].sha256})),/distinct/);
  assert.throws(()=>verifyPreview(id,mutate(m=>{m.views[4].label=m.views[2].label})),/distinct/);
  for (const dir of ['social/','backend/cards/','backend/tiles/']) {
    assert.throws(()=>verifyPreview(id,file=>file.startsWith(dir)?Buffer.from([255,216]):read(file)),/outdated/);
  }
  const index = createPreviews();
  assert.equal(index.ready({...listing,image:'/preview/other.jpg'},cards),false);
  assert.equal(index.ready(listing,new Set()),false);
  assert.throws(index.check,/primary local preview/);
});
