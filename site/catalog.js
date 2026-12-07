(() => {
  'use strict';

  const catalog = {
    model: { id: 'one', name: 'APEX ONE', basePriceCents: 10000000, priceMode: 'demo' },
    models: {
      one: { id: 'one', name: 'APEX ONE', basePriceCents: 10000000, priceMode: 'demo' },
      gt: { id: 'gt', name: 'APEX GT', basePriceCents: 14000000, priceMode: 'demo' },
      x: { id: 'x', name: 'APEX X', basePriceCents: 12000000, priceMode: 'demo' }
    },
    modelDefaults: {
      one: { colorId: 'titan', wheelKey: 'a', interiorKey: 'obsidian', packageKey: 'signature', roofKey: 'standard', size: '21', caliperValue: '#c9f34a', detailKey: 'signature', tech: ['lighting'] },
      gt: { colorId: 'graphite', wheelKey: 'b', interiorKey: 'terra', packageKey: 'signature', roofKey: 'panoramic', size: '21', caliperValue: '#ed6b55', detailKey: 'carbon-mirror', tech: ['lighting', 'audio', 'range'] },
      x: { colorId: 'moss', wheelKey: 'a', interiorKey: 'arctic', packageKey: 'urban', roofKey: 'panoramic', size: '20', caliperValue: '#a7783d', detailKey: 'body-mirror', tech: ['lighting', 'parking', 'range'] }
    },
    modelOptions: {
      one: {
        colors: ['titan', 'graphite', 'moss', 'signal'], wheels: ['a', 'b', 'c'],
        interiors: ['obsidian', 'arctic', 'terra', 'carbon'], packages: ['signature', 'urban', 'track', 'night'],
        roofs: ['standard', 'panoramic'], details: ['signature', 'stealth', 'clear', 'smoked', 'body-mirror', 'carbon-mirror'],
        calipers: ['#c9f34a', '#ed6b55', '#e7ede8', '#a7783d'], sizes: ['20', '21', '22'],
        tech: ['lighting', 'hud', 'audio', 'parking', 'track', 'range']
      },
      gt: {
        colors: ['titan', 'graphite', 'signal'], wheels: ['b', 'c'],
        interiors: ['obsidian', 'terra', 'carbon'], packages: ['signature', 'track', 'night'],
        roofs: ['standard', 'panoramic'], details: ['signature', 'stealth', 'clear', 'smoked', 'carbon-mirror'],
        calipers: ['#ed6b55', '#e7ede8', '#a7783d'], sizes: ['21', '22'],
        tech: ['lighting', 'hud', 'audio', 'track', 'range']
      },
      x: {
        colors: ['titan', 'graphite', 'moss'], wheels: ['a', 'b'],
        interiors: ['obsidian', 'arctic', 'terra'], packages: ['signature', 'urban', 'night'],
        roofs: ['standard', 'panoramic'], details: ['signature', 'clear', 'smoked', 'body-mirror'],
        calipers: ['#c9f34a', '#e7ede8', '#a7783d'], sizes: ['20', '21'],
        tech: ['lighting', 'hud', 'audio', 'parking', 'range']
      }
    },
    colors: {
      titan: { color: 'ТИТАН', colorValue: '#d8dde0', shadow: '#657077', priceCents: 0 },
      graphite: { color: 'ГРАФИТ', colorValue: '#152020', shadow: '#050909', priceCents: 65000 },
      moss: { color: 'МОРСКОЙ МХ', colorValue: '#536d63', shadow: '#192c27', priceCents: 85000 },
      signal: { color: 'СИГНАЛ', colorValue: '#c9f34a', shadow: '#718c1e', priceCents: 120000 }
    },
    wheels: {
      a: { name: 'AERO / 01', priceCents: 0 }, b: { name: 'VECTOR / 02', priceCents: 180000 }, c: { name: 'CORE / 03', priceCents: 260000 }
    },
    interiors: {
      obsidian: { name: 'OBSIDIAN', color: '#172321', priceCents: 0 }, arctic: { name: 'ARCTIC', color: '#dfe9e0', priceCents: 90000 },
      terra: { name: 'TERRA', color: '#6d4937', priceCents: 110000 }, carbon: { name: 'CARBON', color: '#252b2a', priceCents: 180000 }
    },
    packages: {
      signature: { name: 'SIGNATURE', priceCents: 0 }, urban: { name: 'URBAN', priceCents: 220000 },
      track: { name: 'TRACK', priceCents: 480000 }, night: { name: 'NIGHT', priceCents: 300000 }
    },
    roofs: { standard: { name: 'STANDARD', priceCents: 0 }, panoramic: { name: 'PANORAMIC', priceCents: 160000 } },
    details: {
      signature: { name: 'SIGNATURE LIGHT', priceCents: 0 }, stealth: { name: 'STEALTH LIGHT', priceCents: 70000 },
      clear: { name: 'CLEAR GLASS', priceCents: 0 }, smoked: { name: 'SMOKED GLASS', priceCents: 50000 },
      'body-mirror': { name: 'BODY MIRRORS', priceCents: 0 }, 'carbon-mirror': { name: 'CARBON MIRRORS', priceCents: 140000 }
    },
    calipers: {
      '#c9f34a': { name: 'LIME CALIPERS', priceCents: 0 }, '#ed6b55': { name: 'RED CALIPERS', priceCents: 45000 },
      '#e7ede8': { name: 'ICE CALIPERS', priceCents: 45000 }, '#a7783d': { name: 'BRONZE CALIPERS', priceCents: 65000 }
    },
    sizes: { '20': { priceCents: -80000 }, '21': { priceCents: 0 }, '22': { priceCents: 220000 } },
    tech: {
      lighting: { name: 'SIGNATURE LIGHTING', priceCents: 0 }, hud: { name: 'PROJECTION HUD', priceCents: 95000 },
      audio: { name: 'APEX AUDIO', priceCents: 125000 }, parking: { name: 'SMART PARKING', priceCents: 70000 },
      track: { name: 'TRACK MODE', priceCents: 150000 }, range: { name: 'RANGE MODE', priceCents: 80000 }
    }
  };

  const presets = {
    signature: {
      name: 'SIGNATURE / ORIGINAL',
      configuration: { colorId: 'titan', wheelKey: 'a', interiorKey: 'obsidian', packageKey: 'signature', roofKey: 'standard', size: '21', caliperValue: '#c9f34a', detailKey: 'signature', tech: ['lighting'] }
    },
    urban: {
      name: 'URBAN / DAILY',
      configuration: { colorId: 'graphite', wheelKey: 'a', interiorKey: 'arctic', packageKey: 'urban', roofKey: 'standard', size: '21', caliperValue: '#e7ede8', detailKey: 'body-mirror', tech: ['lighting', 'audio', 'parking', 'range'] }
    },
    track: {
      name: 'TRACK / PERFORMANCE',
      configuration: { colorId: 'signal', wheelKey: 'c', interiorKey: 'carbon', packageKey: 'track', roofKey: 'standard', size: '22', caliperValue: '#ed6b55', detailKey: 'stealth', tech: ['lighting', 'audio', 'track'] }
    },
    night: {
      name: 'NIGHT / STEALTH',
      configuration: { colorId: 'moss', wheelKey: 'b', interiorKey: 'obsidian', packageKey: 'night', roofKey: 'standard', size: '21', caliperValue: '#a7783d', detailKey: 'smoked', tech: ['lighting', 'hud', 'audio'] }
    }
  };

  const compatibilityRules = [
    { id: 'size-22-package', when: (c) => c.size === '22' && !['signature', 'track'].includes(c.packageKey), message: 'Размер 22″ доступен только для пакетов SIGNATURE и TRACK.' },
    { id: 'wheel-core-size', when: (c) => c.wheelKey === 'c' && c.size !== '22', message: 'Диски CORE / 03 требуют размер 22″.' },
    { id: 'track-mode-package', when: (c) => c.tech.includes('track') && c.packageKey !== 'track', message: 'TRACK MODE доступен только с пакетом TRACK.' },
    { id: 'parking-track-conflict', when: (c) => c.tech.includes('parking') && c.packageKey === 'track', message: 'SMART PARKING несовместим с пакетом TRACK.' },
    { id: 'smoked-panoramic', when: (c) => c.detailKey === 'smoked' && c.roofKey === 'panoramic', message: 'SMOKED GLASS несовместим с панорамной крышей.' }
  ];

  const schema = {
    colors: Object.fromEntries(Object.entries(catalog.colors).map(([id, value]) => [id, { color: value.color, colorValue: value.colorValue, shadow: value.shadow }])),
    wheels: Object.fromEntries(Object.entries(catalog.wheels).map(([id, value]) => [id, value.name])),
    interiors: Object.fromEntries(Object.entries(catalog.interiors).map(([id, value]) => [id, { name: value.name, color: value.color }])),
    packages: Object.fromEntries(Object.entries(catalog.packages).map(([id, value]) => [id, value.name])),
    roofs: Object.fromEntries(Object.entries(catalog.roofs).map(([id, value]) => [id, value.name])),
    details: Object.fromEntries(Object.entries(catalog.details).map(([id, value]) => [id, value.name])),
    calipers: Object.fromEntries(Object.entries(catalog.calipers).map(([id, value]) => [id, value.name])),
    sizes: Object.keys(catalog.sizes),
    tech: Object.keys(catalog.tech)
  };

  const checkCompatibility = (configuration) => {
    const errors = compatibilityRules.filter((rule) => rule.when(configuration)).map((rule) => ({ id: rule.id, message: rule.message }));
    const modelId = configuration.modelId || 'one';
    const allowed = catalog.modelOptions[modelId];
    if (!allowed) {
      errors.push({ id: 'unknown-model', message: 'Выбрана неизвестная модель APEX.' });
    } else {
      const fields = [
        ['colorId', 'colors', 'цвет кузова'], ['wheelKey', 'wheels', 'диски'],
        ['interiorKey', 'interiors', 'интерьер'], ['packageKey', 'packages', 'пакет'],
        ['roofKey', 'roofs', 'крыша'], ['detailKey', 'details', 'внешняя отделка'],
        ['caliperValue', 'calipers', 'цвет суппортов'], ['size', 'sizes', 'размер дисков']
      ];
      fields.forEach(([key, group, label]) => {
        if (!allowed[group].includes(String(configuration[key]))) errors.push({ id: `model-${modelId}-${group}`, message: `${label} недоступны для ${catalog.models[modelId].name}.` });
      });
      const unsupportedTech = (configuration.tech || []).filter((id) => !allowed.tech.includes(id));
      if (unsupportedTech.length) errors.push({ id: `model-${modelId}-tech`, message: `Некоторые технологии недоступны для ${catalog.models[modelId].name}: ${unsupportedTech.join(', ')}.` });
    }
    return { valid: errors.length === 0, errors };
  };

  window.APEX_CATALOG = Object.freeze({ catalog, schema, presets, compatibilityRules, checkCompatibility });
})();
