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
assert.ok(geometrySource.includes('rotorHoleTransform.rotation.set(Math.PI / 2, 0, 0)'), 'Brake rotor perforations must face the wheel correctly');
assert.ok(geometrySource.includes('new THREE.InstancedMesh(rotorHoleGeometry, materials.carbon, 20)'), 'Brake rotor perforations must use instancing to limit draw calls');
assert.ok(geometrySource.includes('new THREE.InstancedMesh(boltGeometry, materials.alloy, 5)'), 'Wheel lug bolts must use instancing');
assert.ok(geometrySource.includes('hood-heat-extractor-'), 'Hood must include restrained functional-looking heat extractors');
assert.ok(geometrySource.includes('rear-led-segment-'), 'Rear light signature must include individual LED segments');
assert.ok(geometrySource.includes('lowerBlade'), 'Front light signature must include a secondary LED blade');
assert.ok(geometrySource.includes('door-card-'), 'Cockpit must include sculpted door cards');
assert.ok(geometrySource.includes('seat-back-stitch-'), 'Seats must include restrained stitching detail');
assert.ok(geometrySource.includes('dashboard-ambient-line'), 'Dashboard must include subtle ambient trim');
assert.ok(geometrySource.includes('{ x: -0.34, y: 1.91, w: 0.65, h: 0.33 }'), 'Glasshouse roofline must remain low and coherent with the roof rails');
assert.ok(geometrySource.includes('setConfiguration'), 'The procedural model must react to configurator changes');
const showroomSource = read('site/showroom.js');
assert.ok(showroomSource.includes('const fill = new THREE.DirectionalLight'), 'Studio must include a soft fill light');
assert.ok(showroomSource.includes('const topStrip = new THREE.DirectionalLight'), 'Studio must include an overhead body highlight');
assert.ok(showroomSource.includes('key.shadow.camera.left = -5'), 'Key-light shadow camera must cover the full vehicle length');
assert.ok(showroomSource.includes('shadows: false, shadowMapSize: 512'), 'Low quality profile must disable shadows and reduce shadow-map cost');
assert.ok(showroomSource.includes('shadowLight.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize)'), 'Quality changes must resize the active shadow map');
assert.ok(showroomSource.includes('camera.lookAt(0, 1.05, 0);'), 'Camera must keep tracking the vehicle while its position changes');
assert.ok(showroomSource.includes('configuredPaint || 0xd8dde0'), 'Scene lighting profiles must not recolor the configured body paint');
assert.ok(showroomSource.includes("['ArrowLeft', 'ArrowRight']"), 'Vehicle rotation must be available from the keyboard');
assert.ok(showroomSource.includes('wheel.rotation.z = progress * 0.8'), 'Scroll-driven wheel rotation must be deterministic');
assert.ok(html.includes('showroom-interaction-hint'), 'The 3D showroom must explain pointer rotation and scroll interaction');
assert.ok(html.includes('id="showroom-canvas" tabindex="0"'), 'The 3D canvas must be keyboard focusable');
assert.ok(styles.includes('.showroom-interaction-hint'), 'The showroom interaction hint must have responsive styling');

console.log('site contract tests: PASS');
