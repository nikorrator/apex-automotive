const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('site/configuration.js', 'utf8');
const context = { window: {}, atob: (value) => Buffer.from(value, 'base64').toString('binary'), btoa: (value) => Buffer.from(value, 'binary').toString('base64'), escape, unescape };
vm.runInNewContext(fs.readFileSync('site/catalog.js', 'utf8'), context, { filename: 'site/catalog.js' });
vm.runInNewContext(source, context, { filename: 'site/configuration.js' });
const api = context.window.APEX_CONFIG_API;
const fallback = {
  colorId: 'titan', color: 'ТИТАН', colorValue: '#d8dde0', shadow: '#657077', wheel: 'AERO / 01', wheelKey: 'a',
  interior: 'OBSIDIAN', interiorKey: 'obsidian', interiorColor: '#172321', package: 'SIGNATURE', packageKey: 'signature',
  roof: 'STANDARD', roofKey: 'standard', size: '21', caliper: 'LIME CALIPERS', caliperValue: '#c9f34a',
  detail: 'SIGNATURE LIGHT', detailKey: 'signature', tech: ['lighting']
};

const valid = api.normalizeConfig({ ...fallback }, fallback);
assert.equal(valid.schemaVersion, 2);
assert.equal(valid.modelId, 'one');

for (const modelId of Object.keys(context.window.APEX_CATALOG.catalog.models)) {
  const modelConfig = api.normalizeConfig({
    ...fallback,
    ...context.window.APEX_CATALOG.catalog.modelDefaults[modelId],
    modelId
  }, fallback);
  assert.ok(modelConfig, `configuration for ${modelId} must normalize`);
  assert.equal(modelConfig.modelId, modelId);
  assert.equal(context.window.APEX_CATALOG.checkCompatibility(modelConfig).valid, true);
}
assert.equal(api.normalizeConfig({ ...fallback, modelId: 'unknown' }, fallback), null);
const modelOptions = context.window.APEX_CATALOG.catalog.modelOptions;
for (const [modelId, options] of Object.entries(modelOptions)) {
  for (const [group, ids] of Object.entries(options)) {
    const sourceGroup = group === 'calipers' ? Object.keys(context.window.APEX_CATALOG.catalog.calipers)
      : group === 'sizes' ? Object.keys(context.window.APEX_CATALOG.catalog.sizes)
      : Object.keys(context.window.APEX_CATALOG.catalog[group]);
    for (const id of ids) assert.ok(sourceGroup.includes(id), `${modelId} references unknown ${group} option ${id}`);
  }
}
assert.equal(api.normalizeConfig({ ...fallback, modelId: 'gt', wheelKey: 'a' }, fallback), null, 'GT must reject ONE-only wheel option');
assert.equal(api.normalizeConfig({ ...fallback, modelId: 'gt', packageKey: 'urban' }, fallback), null, 'GT must reject URBAN package');
assert.equal(api.normalizeConfig({ ...fallback, modelId: 'x', packageKey: 'track', tech: ['lighting', 'track'] }, fallback), null, 'X must reject TRACK package and technology');
assert.equal(api.normalizeConfig({ ...fallback, modelId: 'x', size: '22' }, fallback), null, 'X must reject 22-inch wheels');
assert.deepEqual(Array.from(valid.tech), ['lighting']);

for (const [id, preset] of Object.entries(context.window.APEX_CATALOG.presets)) {
  const normalized = api.normalizeConfig({ ...fallback, ...preset.configuration }, fallback);
  assert.ok(normalized, `preset ${id} must normalize`);
  assert.equal(context.window.APEX_CATALOG.checkCompatibility(normalized).valid, true, `preset ${id} must be compatible`);
}

assert.equal(api.normalizeConfig({ ...fallback, color: '<img src=x onerror=alert(1)>' }, fallback).color, 'ТИТАН');
assert.equal(api.normalizeConfig({ ...fallback, unknown: 'unexpected' }, fallback), null);
assert.equal(api.normalizeConfig({ ...fallback, size: '999' }, fallback), null);
assert.equal(api.normalizeConfig({ ...fallback, tech: ['lighting', 'lighting'] }, fallback), null);
assert.equal(api.normalizeConfig({ ...fallback, schemaVersion: 99 }, fallback), null);
assert.equal(api.normalizeConfig({ ...fallback, colorValue: 'javascript:alert(1)' }, fallback).colorValue, '#d8dde0');
assert.equal(api.decodePayload('x'.repeat(api.MAX_PAYLOAD_CHARS + 1), fallback), null);
const encoded = api.encodePayload(valid);
assert.equal(api.decodePayload(encoded, fallback).color, 'ТИТАН');
assert.equal(api.decodePayload(encoded, fallback).tech[0], 'lighting');
assert.equal(api.decodePayload('%invalid-encoding', fallback), null);

const legacy = api.normalizeConfig({ ...fallback }, fallback);
assert.equal(legacy.color, 'ТИТАН');
assert.equal(legacy.packageKey, 'signature');

console.log('configuration tests: PASS');
