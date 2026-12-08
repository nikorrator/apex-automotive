const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const context = { window: {} };
vm.runInNewContext(fs.readFileSync('site/catalog.js', 'utf8'), context, { filename: 'site/catalog.js' });
vm.runInNewContext(fs.readFileSync('site/pricing.js', 'utf8'), context, { filename: 'site/pricing.js' });
const catalog = context.window.APEX_CATALOG;
const pricing = context.window.APEX_PRICING;
assert.deepEqual(Object.keys(catalog.schema.colors).sort(), Object.keys(catalog.catalog.colors).sort());
assert.deepEqual(Object.keys(catalog.schema.wheels).sort(), Object.keys(catalog.catalog.wheels).sort());
assert.deepEqual(Array.from(catalog.schema.tech).sort(), Object.keys(catalog.catalog.tech).sort());
const base = {
  colorId: 'titan', wheelKey: 'a', interiorKey: 'obsidian', packageKey: 'signature', roofKey: 'standard',
  size: '21', caliperValue: '#c9f34a', detailKey: 'signature', tech: ['lighting']
};

assert.equal(catalog.checkCompatibility(base).valid, true);
for (const [id, preset] of Object.entries(catalog.presets)) {
  assert.equal(catalog.checkCompatibility({ ...base, ...preset.configuration }).valid, true, `preset ${id} must be compatible`);
}
assert.equal(catalog.checkCompatibility({ ...base, size: '22', packageKey: 'urban' }).valid, false);
assert.equal(catalog.checkCompatibility({ ...base, wheelKey: 'c' }).valid, false);
assert.equal(catalog.checkCompatibility({ ...base, tech: ['lighting', 'track'] }).valid, false);
assert.equal(catalog.checkCompatibility({ ...base, packageKey: 'track', tech: ['lighting', 'parking'] }).valid, false);
assert.equal(catalog.checkCompatibility({ ...base, roofKey: 'panoramic', detailKey: 'smoked' }).valid, false);

assert.equal(catalog.checkCompatibility({ ...base, modelId: 'gt', wheelKey: 'a' }).valid, false);
assert.equal(catalog.checkCompatibility({ ...base, modelId: 'gt', packageKey: 'urban' }).valid, false);
assert.equal(catalog.checkCompatibility({ ...base, modelId: 'x', tech: ['lighting', 'track'] }).valid, false);
assert.equal(catalog.checkCompatibility({ ...base, modelId: 'x', size: '22' }).valid, false);
assert.equal(catalog.checkCompatibility({ ...base, modelId: 'x', wheelKey: 'a', size: '20' }).valid, true);

const first = pricing.calculatePrice(base);
assert.equal(first.available, true);
assert.equal(first.demo, true);
assert.equal(Number.isSafeInteger(first.totalCents), true);
assert.equal(first.totalCents, 10000000);
const gtPrice = pricing.calculatePrice({ ...base, modelId: 'gt' });
const xPrice = pricing.calculatePrice({ ...base, modelId: 'x' });
assert.equal(gtPrice.totalCents - first.totalCents, 4000000);
assert.equal(xPrice.totalCents - first.totalCents, 2000000);
assert.equal(gtPrice.demo, true);
assert.equal(xPrice.demo, true);
for (const [modelId, defaults] of Object.entries(catalog.catalog.modelDefaults)) {
  assert.equal(catalog.checkCompatibility({ ...base, ...defaults }).valid, true, `default build for ${modelId} must be compatible`);
}
const upgraded = pricing.calculatePrice({ ...base, colorId: 'signal', wheelKey: 'b', interiorKey: 'carbon', packageKey: 'track', tech: ['lighting', 'audio', 'track'] });
assert.equal(upgraded.available, true);
assert.ok(upgraded.totalCents > first.totalCents);
assert.match(pricing.formatPrice(upgraded.totalCents), /€/);
assert.equal(pricing.calculatePrice({ ...base, colorId: 'missing' }).available, false);

console.log('catalog/pricing tests: PASS');
