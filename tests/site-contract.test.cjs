'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const html = read('site/index.html');
const context = { window: {} };
vm.runInNewContext(read('site/catalog.js'), context, { filename: 'site/catalog.js' });

const modelIds = Object.keys(context.window.APEX_CATALOG.catalog.models).sort();
const modelButtons = Array.from(html.matchAll(/<button\b[^>]*data-model="([^"]+)"/g), (match) => match[1]);
assert.deepEqual([...new Set(modelButtons)].sort(), modelIds, 'HTML model buttons must match catalog model IDs');
for (const modelId of modelIds) {
  assert.equal(modelButtons.filter((id) => id === modelId).length, 2, `${modelId} must appear in both model and configurator selectors`);
  assert.ok(context.window.APEX_CATALOG.catalog.modelDefaults[modelId], `${modelId} must have a default build`);
}

const stepButtons = Array.from(html.matchAll(/data-config-step-button="([^"]+)"/g), (match) => match[1]).sort();
const stepPanels = [...new Set(Array.from(html.matchAll(/data-config-step="([^"]+)"/g), (match) => match[1]))].sort();
assert.deepEqual(stepButtons, stepPanels, 'Every configurator step must have a matching panel');

const requiredScripts = ['catalog.js', 'configuration.js', 'pricing.js', 'configuration-storage.js', 'app.js', 'apex-one-geometry.js', 'showroom.js'];
const scriptPositions = requiredScripts.map((name) => html.indexOf(`src="${name}"`));
assert.ok(scriptPositions.every((position) => position >= 0), 'All required application scripts must be loaded');
assert.deepEqual([...scriptPositions].sort((a, b) => a - b), scriptPositions, 'Application scripts must preserve dependency order');

for (const id of ['config-preview', 'config-preview-model', 'config-summary', 'config-price-total']) {
  assert.ok(html.includes(`id="${id}"`), `Missing required configurator element: ${id}`);
}


const geometryIds = Array.from(html.matchAll(/data-model-geometry="([^"]+)"/g), (match) => match[1]);
assert.deepEqual([...new Set(geometryIds)].sort(), modelIds, 'SVG preview must provide one distinct silhouette per catalog model');
assert.equal(geometryIds.length, modelIds.length, 'Each model silhouette must be declared exactly once');
const svgOpen = html.match(/<svg class="config-car"[^>]*data-model="([^"]+)"/);
assert.equal(svgOpen?.[1], 'one', 'SVG preview must have a valid initial model');
const appSource = read('site/app.js');
assert.ok(appSource.includes("const modelButtons = $('button[data-model]');"), 'Model event handlers must target buttons, not the SVG preview');
assert.ok(appSource.includes('setOptionAvailability(packages,'), 'Configurator must apply per-model option availability');
assert.ok(appSource.includes('setOptionAvailability(techInputs,'), 'Technology controls must respect per-model availability');
const catalogSource = read('site/catalog.js');
assert.ok(catalogSource.includes('modelOptions: {'), 'Catalog must define per-model option matrices');
const styles = read('site/styles.css');
for (const modelId of modelIds) {
  assert.ok(styles.includes(`[data-model-geometry="${modelId}"]`), `Missing SVG visibility rule for ${modelId}`);
}

const geometrySource = read('site/apex-one-geometry.js');
assert.ok(html.indexOf('src="apex-one-geometry.js"') < html.indexOf('src="showroom.js"'), 'Procedural geometry engine must load before the showroom');
assert.ok(geometrySource.includes('window.APEX_ONE_GEOMETRY'), 'APEX ONE must expose its procedural geometry factory');
for (const part of ['body-shell', 'glasshouse', 'headlamp-assembly', 'wheel-assembly', 'front-splitter', 'rear-diffuser', 'dashboard', 'seat-back', 'panoramic-roof-glass']) {
  assert.ok(geometrySource.includes(part), `Procedural APEX ONE geometry is missing component: ${part}`);
}
assert.ok(geometrySource.includes('new THREE.TorusGeometry'), 'Wheel arches and detailed wheel geometry must be generated procedurally');
assert.ok(geometrySource.includes('Three shallow circumferential tread channels'), 'Wheel geometry must include low-overhead tread definition');
assert.ok(geometrySource.includes('bolt.position.set'), 'Wheel hubs must include visible lug bolts');
assert.ok(geometrySource.includes('hole.rotation.x = Math.PI / 2'), 'Brake rotor perforations must face the wheel correctly');
assert.ok(geometrySource.includes('setConfiguration'), 'The procedural model must react to configurator changes');
const showroomSource = read('site/showroom.js');
assert.ok(showroomSource.includes('const fill = new THREE.DirectionalLight'), 'Studio must include a soft fill light');
assert.ok(showroomSource.includes('const topStrip = new THREE.DirectionalLight'), 'Studio must include an overhead body highlight');
assert.ok(showroomSource.includes('key.shadow.camera.left = -5'), 'Key-light shadow camera must cover the full vehicle length');
assert.ok(html.includes('showroom-interaction-hint'), 'The 3D showroom must explain pointer rotation and scroll interaction');
assert.ok(styles.includes('.showroom-interaction-hint'), 'The showroom interaction hint must have responsive styling');

console.log('site contract tests: PASS');
