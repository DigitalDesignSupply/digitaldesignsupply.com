'use strict';

// Offline only (requires sharp). Save the public reference sheet, including
// any branding, as <product-id>.jpg or <product-id>.svg before running:
// node backend/build-collection-tiles.cjs path/to/sheets/*
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const directory = path.join(__dirname, 'tiles');

async function build(source) {
  const id = path.parse(source).name;
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error('Expected a product ID as the file name');
  const image = sharp(source);
  for (const width of [192, 336, 512, 672]) {
    const {data, info} = await image.clone().resize({width})
      .webp({quality:85, effort:5}).toBuffer({resolveWithObject:true});
    fs.writeFileSync(path.join(directory, `${id}-${width}x${info.height}.webp`), data);
  }
}

async function main() {
  fs.mkdirSync(directory, {recursive:true});
  for (const source of process.argv.slice(2)) await build(source);
}

main().catch(error => { console.error(error); process.exitCode = 1; });
