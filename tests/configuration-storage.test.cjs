const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const values = new Map();
const context = {
  window: {},
  localStorage: { getItem: (key) => values.get(key) || null, setItem: (key, value) => values.set(key, value) },
  globalThis: {},
  Date, Math, JSON
};
context.window.localStorage = context.localStorage;
vm.runInNewContext(fs.readFileSync('site/catalog.js', 'utf8'), context, { filename: 'site/catalog.js' });
vm.runInNewContext(fs.readFileSync('site/configuration.js', 'utf8'), context, { filename: 'site/configuration.js' });
vm.runInNewContext(fs.readFileSync('site/configuration-storage.js', 'utf8'), context, { filename: 'site/configuration-storage.js' });
const storage = context.window.APEX_STORAGE;
const config = {
  schemaVersion: 2, modelId: 'one', trimId: 'signature', colorId: 'titan', color: 'ТИТАН', colorValue: '#d8dde0', shadow: '#657077',
  wheelKey: 'a', wheel: 'AERO / 01', interiorKey: 'obsidian', interior: 'OBSIDIAN', interiorColor: '#172321', packageKey: 'signature', package: 'SIGNATURE',
  roofKey: 'standard', roof: 'STANDARD', size: '21', caliper: 'LIME CALIPERS', caliperValue: '#c9f34a', detailKey: 'signature', detail: 'SIGNATURE LIGHT', tech: ['lighting']
};

assert.equal(storage.read().length, 0);
const saved = storage.save('Тестовая сборка', config);
assert.equal(saved.name, 'Тестовая сборка');
assert.equal(storage.read().length, 1);
assert.equal(storage.save('Тестовая сборка', { ...config, colorId: 'signal' }).configuration.colorId, 'signal');
assert.equal(storage.read().length, 1);
const exported = storage.exportJSON(config);
assert.equal(storage.importJSON(exported).colorId, 'titan');
assert.equal(storage.importJSON('{"configuration":{"unknown":true}}'), null);
values.set(storage.STORAGE_KEY, JSON.stringify([{ id: 'bad', name: 'broken', configuration: { unknown: true } }]));
assert.equal(storage.read().length, 0);
console.log('configuration storage tests: PASS');
