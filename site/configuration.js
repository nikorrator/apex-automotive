(() => {
  'use strict';

  const MAX_PAYLOAD_CHARS = 16000;
  const HEX_COLOR = /^#[0-9a-f]{6}$/i;
  const TECH_OPTIONS = ['lighting', 'hud', 'audio', 'parking', 'track', 'range'];
  const CATALOG = Object.freeze({
    colors: {
      titan: { color: 'ТИТАН', colorValue: '#d8dde0', shadow: '#657077' },
      graphite: { color: 'ГРАФИТ', colorValue: '#152020', shadow: '#050909' },
      moss: { color: 'МОРСКОЙ МХ', colorValue: '#536d63', shadow: '#192c27' },
      signal: { color: 'СИГНАЛ', colorValue: '#c9f34a', shadow: '#718c1e' }
    },
    wheels: { a: 'AERO / 01', b: 'VECTOR / 02', c: 'CORE / 03' },
    interiors: {
      obsidian: { name: 'OBSIDIAN', color: '#172321' },
      arctic: { name: 'ARCTIC', color: '#dfe9e0' },
      terra: { name: 'TERRA', color: '#6d4937' },
      carbon: { name: 'CARBON', color: '#252b2a' }
    },
    packages: { signature: 'SIGNATURE', urban: 'URBAN', track: 'TRACK', night: 'NIGHT' },
    roofs: { standard: 'STANDARD', panoramic: 'PANORAMIC' },
    details: {
      signature: 'SIGNATURE LIGHT', stealth: 'STEALTH LIGHT', clear: 'CLEAR GLASS',
      smoked: 'SMOKED GLASS', 'body-mirror': 'BODY MIRRORS', 'carbon-mirror': 'CARBON MIRRORS'
    },
    calipers: {
      '#c9f34a': 'LIME CALIPERS', '#ed6b55': 'RED CALIPERS',
      '#e7ede8': 'ICE CALIPERS', '#a7783d': 'BRONZE CALIPERS'
    },
    sizes: ['20', '21', '22']
  });

  const ALLOWED_KEYS = new Set([
    'schemaVersion', 'modelId', 'trimId', 'colorId', 'color', 'colorValue', 'shadow',
    'wheelKey', 'wheel', 'interiorKey', 'interior', 'interiorColor', 'packageKey', 'package',
    'roofKey', 'roof', 'size', 'caliper', 'caliperValue', 'detailKey', 'detail', 'tech'
  ]);
  const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
  const hasOnlyAllowedKeys = (value) => Object.keys(value).every((key) => ALLOWED_KEYS.has(key));
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const findColorId = (input) => Object.entries(CATALOG.colors).find(([, value]) => (
    input.colorId === undefined ? value.color === input.color && value.colorValue.toLowerCase() === String(input.colorValue).toLowerCase() : true
  ))?.[0];

  const normalizeConfig = (input, fallback) => {
    if (!isObject(input) || !hasOnlyAllowedKeys(input)) return null;
    if (input.schemaVersion !== undefined && input.schemaVersion !== 1 && input.schemaVersion !== 2) return null;
    if (input.modelId !== undefined && input.modelId !== 'one') return null;

    const base = clone(fallback);
    const colorId = input.colorId || findColorId(input);
    const wheelKey = input.wheelKey;
    const interiorKey = input.interiorKey;
    const packageKey = input.packageKey;
    const roofKey = input.roofKey;
    const detailKey = input.detailKey;
    const size = String(input.size ?? '');
    const caliperValue = String(input.caliperValue ?? '').toLowerCase();

    if (!colorId || !CATALOG.colors[colorId] || !CATALOG.wheels[wheelKey] || !CATALOG.interiors[interiorKey]
      || !CATALOG.packages[packageKey] || !CATALOG.roofs[roofKey] || !CATALOG.details[detailKey]
      || !CATALOG.sizes.includes(size) || !Object.prototype.hasOwnProperty.call(CATALOG.calipers, caliperValue)
      || !Array.isArray(input.tech) || input.tech.length > TECH_OPTIONS.length
      || input.tech.some((item) => !TECH_OPTIONS.includes(item)) || new Set(input.tech).size !== input.tech.length) return null;

    const color = CATALOG.colors[colorId];
    const interior = CATALOG.interiors[interiorKey];
    const result = {
      schemaVersion: 2,
      modelId: 'one',
      trimId: packageKey,
      colorId,
      color: color.color,
      colorValue: color.colorValue,
      shadow: color.shadow,
      wheelKey,
      wheel: CATALOG.wheels[wheelKey],
      interiorKey,
      interior: interior.name,
      interiorColor: interior.color,
      packageKey,
      package: CATALOG.packages[packageKey],
      roofKey,
      roof: CATALOG.roofs[roofKey],
      size,
      caliper: CATALOG.calipers[caliperValue],
      caliperValue,
      detailKey,
      detail: CATALOG.details[detailKey],
      tech: [...input.tech]
    };
    return result;
  };

  const decodePayload = (encoded, fallback) => {
    if (typeof encoded !== 'string' || encoded.length === 0 || encoded.length > MAX_PAYLOAD_CHARS) return null;
    try {
      const decoded = decodeURIComponent(escape(atob(decodeURIComponent(encoded))));
      if (decoded.length > MAX_PAYLOAD_CHARS) return null;
      const parsed = JSON.parse(decoded);
      return normalizeConfig(parsed, fallback);
    } catch (error) {
      return null;
    }
  };

  const encodePayload = (config) => encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(config)))));
  const isValidHexColor = (value) => typeof value === 'string' && HEX_COLOR.test(value);

  window.APEX_CONFIG_API = Object.freeze({
    CATALOG,
    TECH_OPTIONS,
    MAX_PAYLOAD_CHARS,
    normalizeConfig,
    decodePayload,
    encodePayload,
    isValidHexColor
  });
})();
