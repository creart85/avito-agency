import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { caseStudies } from '../dist/cases-data.js';
import { caseGalleries, getGalleryFrame } from '../dist/gallery.js';

const dist = new URL('../dist/', import.meta.url);
const html = readFileSync(new URL('index.html', dist), 'utf8');

function imageSize(bytes, src) {
  if (src.endsWith('.png')) {
    assert.equal(bytes.toString('hex', 0, 8), '89504e470d0a1a0a', src);
    assert.equal(bytes.toString('ascii', 12, 16), 'IHDR', src);
    return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
  }
  // JPEG stores height before width in the start-of-frame segment.
  assert.equal(bytes.readUInt16BE(0), 0xffd8, src);
  let offset = 2;
  while (offset + 8 < bytes.length && bytes[offset] === 0xff) {
    while (bytes[offset] === 0xff) offset++;
    const marker = bytes[offset++];
    if (marker === 0xda || marker === 0xd9) break;
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return [bytes.readUInt16BE(offset + 5), bytes.readUInt16BE(offset + 3)];
    }
    const length = bytes.readUInt16BE(offset);
    assert.ok(length >= 2, src);
    offset += length;
  }
  assert.fail(`Missing JPEG frame in ${src}`);
}

test('every gallery frame has a unique file, accurate dimensions and meaningful Russian labels', () => {
  const hashes = new Map();
  const mismatches = [];
  assert.equal(Object.keys(caseGalleries).length, caseStudies.length);
  for (const { galleryId, images } of caseStudies) {
    assert.ok(images.length, galleryId);
    images.forEach((frame, index) => {
      const { src, alt, caption, width, height } = frame;
      assert.deepEqual(getGalleryFrame(galleryId, index)?.item, frame, src);
      assert.match(src, /^\.\/assets\/case-studies\/[a-z\d-]+\.(?:png|jpe?g)$/);
      for (const label of [alt, caption]) {
        assert.match(label, /[а-яё]{3}/iu, src);
        assert.doesNotMatch(label, /<[^>]+>|https?:\/\/|undefined|\[заполню позже\]/iu, src);
      }
      const bytes = readFileSync(new URL(src, dist));
      const hash = createHash('sha256').update(bytes).digest('hex');
      assert.ok(!hashes.has(hash), `${src} duplicates ${hashes.get(hash)}`);
      hashes.set(hash, src);
      const [w, h] = imageSize(bytes, src);
      if (w !== width || h !== height) mismatches.push(`${src}: ${width}×${height} → ${w}×${h}`);
    });
  }
  assert.deepEqual(mismatches, [], 'Catalog dimensions must match original files');
});

test('local src, srcset and href targets resolve and both downloads are PDFs', () => {
  const files = new Set();
  for (const [, attribute, , raw] of html.matchAll(/\s(src|srcset|href)\s*=\s*(["'])(.*?)\2/gis)) {
    const targets = attribute === 'srcset' ? raw.split(',').map(s => s.trim().split(/\s+/)[0]) : [raw.trim()];
    for (const target of targets) {
      if (/^(?:#|\/\/|[a-z][\w+.-]*:)/i.test(target)) continue;
      const file = new URL(target, dist);
      file.hash = file.search = '';
      assert.ok(target && file.href.startsWith(dist.href), target);
      files.add(file.pathname.endsWith('/') ? new URL('index.html', file).href : file.href);
    }
  }
  for (const href of files) {
    const stat = statSync(new URL(href), { throwIfNoEntry: false });
    assert.ok(stat?.isFile() && stat.size, `Missing or empty file: ${href}`);
  }
  for (const name of ['avito-account-checklist.pdf', 'agency-presentation.pdf']) {
    const pdf = new URL(`assets/materials/${name}`, dist);
    assert.ok(files.has(pdf.href), `Missing link to ${name}`);
    assert.equal(readFileSync(pdf).toString('ascii', 0, 5), '%PDF-', name);
  }
});

test('only the agency artwork and the 46 catalogued statistics frames are published', () => {
  const covers = readdirSync(new URL('assets/creatives/', dist)).sort();
  const allowed = ['audience', 'channel', 'results', 'training'].flatMap(id =>
    [480, 960].map(width => id + '-' + width + '.webp'));
  assert.deepEqual(covers, allowed);
  const frames = caseStudies.flatMap(study => study.images.map(img => img.src.split('/').pop())).sort();
  assert.equal(frames.length, 46);
  assert.deepEqual(readdirSync(new URL('assets/case-studies/', dist)).sort(), frames);
  for (const name of readdirSync(dist, { recursive: true })) {
    assert.doesNotMatch(name, /(?:^|[\\/])client-.*\.(?:png|webp|jpe?g)$/i);
    if (/\.(?:js|css|html|json)$/i.test(name)) {
      const file = new URL(name.replaceAll('\\', '/'), dist);
      assert.doesNotMatch(readFileSync(file, 'utf8'), /assets\/creatives\/client-/i);
    }
  }
});
