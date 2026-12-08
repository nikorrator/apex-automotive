(() => {
  'use strict';

  const models = {
    one: {
      number: '01',
      name: 'APEX ONE',
      type: 'ЭЛЕКТРИЧЕСКОЕ КУПЕ',
      copy: 'Чистая форма. Мгновенный отклик. Лёгкое купе создано для тех, кто чувствует каждый поворот.',
      accel: '3,2 с',
      range: '510 км',
      power: '420 кВт',
      image: 'assets/model-one.webp',
      alt: 'Концепт-кар APEX ONE'
    },
    gt: {
      number: '02',
      name: 'APEX GT',
      type: 'ГРАН-ТУРИЗМО',
      copy: 'Дальние маршруты становятся ближе. Мощь и тишина в идеальном балансе.',
      accel: '2,9 с',
      range: '620 км',
      power: '560 кВт',
      image: 'assets/model-gt.webp',
      alt: 'Концепт-кар APEX GT'
    },
    x: {
      number: '03',
      name: 'APEX X',
      type: 'СПОРТИВНЫЙ КРОССОВЕР',
      copy: 'Свобода без компромиссов. Смелый силуэт для дорог, которые ещё предстоит открыть.',
      accel: '3,8 с',
      range: '540 км',
      power: '390 кВт',
      image: 'assets/model-x.webp',
      alt: 'Концепт-кар APEX X'
    }
  };
  const modelKeys = Object.keys(models);

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let currentKey = 'one';
  let scrollFrame = null;
  let imageAnimation = null;

  const navToggle = $('.nav-toggle');
  const mainNav = $('#main-nav');
  const siteHeader = $('.site-header');
  const progress = $('#scroll-progress');

  const setMenuOpen = (isOpen) => {
    if (!navToggle || !mainNav) return;
    navToggle.classList.toggle('is-open', isOpen);
    mainNav.classList.toggle('is-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
  };

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      setMenuOpen(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    $$('a', mainNav).forEach((link) => link.addEventListener('click', () => setMenuOpen(false)));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        navToggle.focus();
      }
    });
  }

  const updateScrollProgress = () => {
    scrollFrame = null;
    const documentElement = document.documentElement;
    const scrollable = documentElement.scrollHeight - window.innerHeight;
    const percentage = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progress) {
      progress.style.width = `${Math.min(100, Math.max(0, percentage))}%`;
      progress.setAttribute('aria-valuenow', String(Math.round(percentage)));
    }
    if (siteHeader) siteHeader.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  const requestScrollUpdate = () => {
    if (scrollFrame === null) scrollFrame = window.requestAnimationFrame(updateScrollProgress);
  };
  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate, { passive: true });
  updateScrollProgress();

  const revealItems = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reducedMotion?.matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('reveal-pending');
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => {
      item.classList.add('reveal-pending');
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  const fields = {
    image: $('#model-image'),
    number: $('#model-number'),
    name: $('#model-name'),
    type: $('#model-type'),
    copy: $('#model-copy'),
    accel: $('#model-accel'),
    range: $('#model-range'),
    power: $('#model-power'),
    count: $('#model-count')
  };
  const modelButtons = $('button[data-model]');
  const prevButton = $('#model-prev');
  const nextButton = $('#model-next');
  const liveRegion = fields.copy?.closest('[aria-live]') || $('#model-live');

  const setText = (element, value) => {
    if (element) element.textContent = value;
  };

  const animateModelImage = (image) => {
    if (!image || reducedMotion?.matches || typeof image.animate !== 'function') return;
    if (imageAnimation) imageAnimation.cancel();
    imageAnimation = image.animate(
      [{ opacity: 0.25 }, { opacity: 1 }],
      { duration: 420, easing: 'ease-out' }
    );
  };

  const renderModel = (key, { animate = false } = {}) => {
    const model = models[key];
    if (!model) return;
    currentKey = key;
    if (configState && configState.modelId !== key) {
      const nextModelConfig = modelConfigurations.get(key) || getModelDefaultConfig(key);
      if (nextModelConfig) commitConfiguration(nextModelConfig, 'modelId');
    }

    setText(fields.number, model.number);
    setText(fields.name, model.name);
    setText(fields.type, model.type);
    setText(fields.copy, `${model.copy} Показатели концептуальные.`);
    setText(fields.accel, model.accel);
    setText(fields.range, model.range);
    setText(fields.power, model.power);
    setText(fields.count, `${model.number} / ${modelKeys.length}`);

    modelButtons.forEach((button) => {
      const selected = button.dataset.model === key;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });

    if (fields.image) {
      fields.image.alt = model.alt;
      fields.image.removeAttribute('aria-hidden');
      fields.image.onerror = () => {
        // Текстовые данные остаются доступными, даже если изображение недоступно.
        fields.image.classList.add('is-unavailable');
        fields.image.setAttribute('aria-hidden', 'true');
      };
      fields.image.onload = () => fields.image.classList.remove('is-unavailable');
      if (fields.image.getAttribute('src') !== model.image) fields.image.src = model.image;
      if (animate) animateModelImage(fields.image);
    }

    if (liveRegion) liveRegion.setAttribute('aria-live', 'polite');
  };

  modelButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.dataset.model;
      if (key && models[key]) renderModel(key, { animate: key !== currentKey });
    });
  });

  const moveModel = (direction) => {
    const index = modelKeys.indexOf(currentKey);
    const nextIndex = (index + direction + modelKeys.length) % modelKeys.length;
    renderModel(modelKeys[nextIndex], { animate: true });
  };
  prevButton?.addEventListener('click', () => moveModel(-1));
  nextButton?.addEventListener('click', () => moveModel(1));

  const configPreview = $('#config-preview');
  const configCar = $('.config-car');
  const configColorName = $('#config-color-name');
  const configWheelName = $('#config-wheel-name');
  const configSummary = $('#config-summary');
  const configSummaryList = $('#config-summary-list');
  const configStatus = $('#config-status');
  const configPriceTotal = $('#config-price-total');
  const configPriceNote = $('#config-price-note');
  const savedList = $('#config-saved-list');
  const compareStatus = $('#config-compare');
  const importFile = $('#config-import-file');
  const swatches = $$('.swatch');
  const wheelOptions = $$('.wheel-option');
  const interiors = $$('.option-pill[data-interior]');
  const packages = $$('.package-option');
  const roofs = $$('.option-pill[data-roof]');
  const sizes = $$('.option-pill[data-size]');
  const calipers = $$('.accent-swatch');
  const details = $$('.option-pill[data-detail]');
  const techInputs = Array.from(document.querySelectorAll('[data-tech]'));
  const presetButtons = Array.from(document.querySelectorAll('.config-preset'));
  const configStepButtons = Array.from(document.querySelectorAll('.config-step-button'));
  const configStepPanels = Array.from(document.querySelectorAll('[data-config-step]'));
  const setConfigStep = (step) => {
    configStepPanels.forEach((panel) => { panel.hidden = panel.dataset.configStep !== step; });
    configStepButtons.forEach((button) => {
      const selected = button.dataset.configStepButton === step;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  };
  configStepButtons.forEach((button) => button.addEventListener('click', () => setConfigStep(button.dataset.configStepButton)));
  setConfigStep('exterior');
  const defaultConfig = { schemaVersion: 2, modelId: 'one', trimId: 'signature', colorId: 'titan', color: 'ТИТАН', colorValue: '#d8dde0', shadow: '#657077', wheel: 'AERO / 01', wheelKey: 'a', interior: 'OBSIDIAN', interiorKey: 'obsidian', interiorColor: '#172321', package: 'SIGNATURE', packageKey: 'signature', roof: 'STANDARD', roofKey: 'standard', size: '21', caliper: 'LIME CALIPERS', caliperValue: '#c9f34a', detail: 'SIGNATURE LIGHT', detailKey: 'signature', tech: ['lighting'] };
  let configState = { ...defaultConfig };
  const modelConfigurations = new Map([['one', { ...defaultConfig, tech: [...defaultConfig.tech] }]]);
  const configApi = window.APEX_CONFIG_API;
  const catalogApi = window.APEX_CATALOG;
  const pricingApi = window.APEX_PRICING;
  const storageApi = window.APEX_STORAGE;
  const getModelDefaultConfig = (modelId) => {
    const modelDefaults = catalogApi?.catalog?.modelDefaults?.[modelId];
    if (!modelDefaults || !models[modelId]) return null;
    return configApi?.normalizeConfig({ ...defaultConfig, ...modelDefaults, modelId }, defaultConfig) || null;
  };
  const buildModelPreset = (preset, modelId) => {
    const defaults = getModelDefaultConfig(modelId);
    const allowed = catalogApi?.catalog?.modelOptions?.[modelId];
    if (!preset || !defaults || !allowed || !allowed.packages.includes(preset.configuration.packageKey)) return null;
    const candidate = { ...defaults, ...preset.configuration, modelId };
    const optionGroups = [
      ['colorId', 'colors'], ['wheelKey', 'wheels'], ['interiorKey', 'interiors'],
      ['roofKey', 'roofs'], ['detailKey', 'details'], ['caliperValue', 'calipers'], ['size', 'sizes']
    ];
    optionGroups.forEach(([key, group]) => {
      if (!allowed[group].includes(String(candidate[key]))) candidate[key] = defaults[key];
    });
    candidate.tech = (preset.configuration.tech || []).filter((id) => allowed.tech.includes(id));
    const normalized = configApi?.normalizeConfig(candidate, defaults);
    return normalized && catalogApi.checkCompatibility(normalized).valid ? normalized : null;
  };
  let configurationRevision = 0;

  const setPressed = (items, active) => items.forEach((item) => {
    item.classList.toggle('is-active', item === active);
    item.setAttribute('aria-pressed', String(item === active));
  });
  const selectBy = (items, attribute, value) => {
    const active = items.find((item) => item.dataset[attribute] === value);
    if (active) setPressed(items, active);
  };
  const setOptionAvailability = (items, isAllowed, modelName, optionLabel) => {
    items.forEach((item) => {
      const allowed = isAllowed(item);
      item.disabled = !allowed;
      item.setAttribute('aria-disabled', String(!allowed));
      item.title = allowed ? '' : `${optionLabel} недоступны для ${modelName}`;
    });
  };
  const setStatus = (message) => setText(configStatus, message);
  const commitConfiguration = (nextState, changedPath) => {
    const normalized = configApi?.normalizeConfig(nextState, defaultConfig);
    if (!normalized) { setStatus('Изменение отклонено: значение отсутствует в каталоге.'); return false; }
    const compatibility = catalogApi?.checkCompatibility(normalized);
    if (compatibility && !compatibility.valid) { setStatus(compatibility.errors[0].message); return false; }
    configState = normalized;
    modelConfigurations.set(normalized.modelId, { ...normalized, tech: [...normalized.tech] });
    if (normalized.modelId !== currentKey) renderModel(normalized.modelId, { animate: true });
    renderConfiguration({ changedPaths: [changedPath] });
    return true;
  };
  const persistConfig = () => {
    try { localStorage.setItem('apex-config-v12', JSON.stringify(configState)); } catch (error) { /* Storage may be unavailable in privacy mode. */ }
  };
  const configPayload = () => configApi.encodePayload(configState);
  const isLocalHostname = (hostname) => ['localhost', '127.0.0.1', '0.0.0.0', '::1', '[::1]'].includes(hostname) || hostname.endsWith('.localhost');
  const buildShareUrl = () => {
    const current = new URL(window.location.href);
    if (!['http:', 'https:'].includes(current.protocol) || isLocalHostname(current.hostname)) return null;
    const payload = configPayload();
    if (!payload || payload.length > (configApi?.MAX_PAYLOAD_CHARS || 16000)) return null;
    current.search = `?config=${payload}`;
    current.hash = 'configurator';
    return current.toString();
  };
  const configText = () => [
    `${models[configState.modelId]?.name || 'APEX ONE'} / ${configState.package}`,
    `Кузов: ${configState.color}`,
    `Диски: ${configState.wheel} / ${configState.size}″`,
    `Интерьер: ${configState.interior}`,
    `Крыша: ${configState.roof}`,
    `Суппорты: ${configState.caliper}`,
    `Детали кузова: ${configState.detail}`,
    `Технологии: ${configState.tech.length ? configState.tech.map((key) => key.toUpperCase()).join(', ') : 'БАЗОВЫЙ НАБОР'}`
  ].join('\n');

  const configurationFields = [
    ['modelId', 'модель'],
    ['colorId', 'цвет кузова'],
    ['wheelKey', 'диски'],
    ['interiorKey', 'интерьер'],
    ['packageKey', 'пакет оснащения'],
    ['roofKey', 'крыша'],
    ['size', 'размер дисков'],
    ['caliperValue', 'тормозные суппорты'],
    ['detailKey', 'свет и внешняя отделка'],
    ['tech', 'технологические опции']
  ];
  const configurationDifferences = (left, right) => configurationFields
    .filter(([key]) => {
      const first = Array.isArray(left[key]) ? left[key].join('|') : left[key];
      const second = Array.isArray(right[key]) ? right[key].join('|') : right[key];
      return first !== second;
    })
    .map(([, label]) => label);
  const renderSavedConfigurations = () => {
    if (!savedList || !storageApi) return;
    const items = storageApi.read();
    savedList.replaceChildren(...items.map((item) => {
      const row = document.createElement('article');
      row.className = 'saved-config-item';
      const title = document.createElement('strong'); title.textContent = item.name;
      const date = document.createElement('time'); const timestamp = Number.isFinite(item.createdAt) && Math.abs(item.createdAt) <= 8640000000000000 ? item.createdAt : Date.now(); date.dateTime = new Date(timestamp).toISOString(); date.textContent = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'short' }).format(timestamp);
      const actions = document.createElement('div'); actions.className = 'saved-config-actions';
      const action = (label, handler) => { const button = document.createElement('button'); button.type = 'button'; button.textContent = label; button.addEventListener('click', handler); actions.append(button); };
      action('Загрузить', () => { if (commitConfiguration(item.configuration, 'savedConfiguration')) { setStatus(`Сборка «${item.name}» загружена.`); renderSavedConfigurations(); } });
      action('Сравнить', () => { const differences = configurationDifferences(configState, item.configuration); setText(compareStatus, differences.length ? `«${item.name}»: отличаются ${differences.join(', ')}.` : `«${item.name}» совпадает с текущей сборкой.`); });
      action('Удалить', () => { storageApi.remove(item.id); renderSavedConfigurations(); setStatus(`Сборка «${item.name}» удалена.`); });
      row.append(title, date, actions); return row;
    }));
    if (!items.length) { const empty = document.createElement('p'); empty.className = 'config-compare'; empty.textContent = 'Пока нет сохранённых сборок.'; savedList.append(empty); }
  };

  const renderConfiguration = ({ save = true, changedPaths = [] } = {}) => {
    if (!configPreview) return;
    const previousConfiguration = configState;
    const normalized = configApi?.normalizeConfig(configState, defaultConfig);
    if (!normalized) {
      configState = { ...defaultConfig };
      setStatus('Некорректные данные конфигурации отклонены. Восстановлены значения по умолчанию.');
    } else {
      configState = normalized;
    }
    const compatibility = catalogApi?.checkCompatibility(configState);
    if (compatibility && !compatibility.valid) {
      configState = { ...defaultConfig };
      setStatus(`Конфигурация восстановлена: ${compatibility.errors[0].message}`);
    }
    const modelOptions = catalogApi.catalog.modelOptions[configState.modelId];
    const modelName = models[configState.modelId]?.name || 'этой модели';
    const colorIdFor = (item) => Object.entries(catalogApi.catalog.colors).find(([, color]) => color.colorValue === item.dataset.color)?.[0];
    setOptionAvailability(swatches, (item) => modelOptions.colors.includes(colorIdFor(item)), modelName, 'Этот цвет');
    setOptionAvailability(wheelOptions, (item) => modelOptions.wheels.includes(item.dataset.wheel), modelName, 'Этот дизайн дисков');
    setOptionAvailability(interiors, (item) => modelOptions.interiors.includes(item.dataset.interior), modelName, 'Этот интерьер');
    setOptionAvailability(packages, (item) => modelOptions.packages.includes(item.dataset.package), modelName, 'Этот пакет');
    setOptionAvailability(roofs, (item) => modelOptions.roofs.includes(item.dataset.roof), modelName, 'Этот вариант крыши');
    setOptionAvailability(sizes, (item) => modelOptions.sizes.includes(item.dataset.size), modelName, 'Этот размер дисков');
    setOptionAvailability(calipers, (item) => modelOptions.calipers.includes(item.dataset.caliper), modelName, 'Этот цвет суппортов');
    setOptionAvailability(details, (item) => modelOptions.details.includes(item.dataset.detail), modelName, 'Эта внешняя деталь');
    setOptionAvailability(techInputs, (item) => modelOptions.tech.includes(item.dataset.tech), modelName, 'Эта технология');
    techInputs.forEach((input) => {
      const label = input.closest('label');
      if (label) label.title = input.disabled ? `Недоступно для ${modelName}` : '';
    });
    const actualChangedPaths = changedPaths.length ? [...changedPaths] : Object.keys(configState).filter((key) => {
      const before = previousConfiguration[key];
      const after = configState[key];
      return Array.isArray(before) ? before.join('|') !== after.join('|') : before !== after;
    });
    configPreview.style.setProperty('--car-color', configState.colorValue);
    configPreview.style.setProperty('--car-shadow', configState.shadow);
    configPreview.style.setProperty('--interior-color', configState.interiorColor);
    configPreview.style.setProperty('--caliper-color', configState.caliperValue);
    configPreview.dataset.model = configState.modelId;
    if (configCar) configCar.dataset.model = configState.modelId;
    configPreview.setAttribute('aria-label', `Стилизованное превью ${models[configState.modelId]?.name || 'APEX'}`);
    setText($('#config-preview-model'), `${models[configState.modelId]?.name || 'APEX'} / CUSTOM`);
    setText($('#car-title'), `Стилизованное превью ${models[configState.modelId]?.name || 'APEX'}`);
    configPreview.dataset.wheel = configState.wheelKey;
    configPreview.dataset.package = configState.packageKey;
    configPreview.dataset.roof = configState.roofKey;
    configPreview.dataset.size = configState.size;
    configPreview.dataset.interior = configState.interiorKey;
    configPreview.dataset.detail = configState.detailKey;
    configPreview.dataset.lighting = String(configState.tech.includes('lighting'));
    presetButtons.forEach((button) => {
      const preset = catalogApi?.presets?.[button.dataset.preset];
      const candidate = buildModelPreset(preset, configState.modelId);
      const compatible = Boolean(candidate && catalogApi.checkCompatibility(candidate).valid);
      button.disabled = !compatible;
      button.setAttribute('aria-disabled', String(!compatible));
      button.title = compatible ? '' : `Пресет недоступен для ${models[configState.modelId]?.name || 'этой модели'}`;
      const selected = Boolean(candidate && Object.keys(defaultConfig).every((key) => (
        Array.isArray(candidate[key]) ? candidate[key].join('|') === configState[key].join('|') : candidate[key] === configState[key]
      )));
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    setText(configColorName, configState.color);
    setText(configWheelName, configState.wheel);
    setText($('#config-interior-name'), configState.interior);
    setText($('#config-package-name'), configState.package);
    setText($('#config-roof-name'), configState.roof);
    setText($('#config-size-name'), `${configState.size}″`);
    setText($('#config-caliper-name'), configState.caliper);
    setText($('#config-detail-name'), configState.detail);
    setText($('#config-interior-badge'), `${configState.interior} / INTERIOR`);
    setText($('#config-tech-badge'), configState.tech.includes('lighting') ? 'SIGNATURE LIGHTING' : 'APEX / CUSTOM');
    setText($('#config-tech-count'), String(configState.tech.length));
    setText(configSummary, `${models[configState.modelId]?.name || 'APEX'} · ${configState.color} · ${configState.package}`);
    const price = pricingApi?.calculatePrice(configState);
    if (configPriceTotal) setText(configPriceTotal, price?.available ? pricingApi.formatPrice(price.totalCents, price.currency) : 'НЕДОСТУПНО');
    if (configPriceNote) setText(configPriceNote, price?.demo ? 'Учебные значения, не оферта' : 'Стоимость не подтверждена');
    if (configSummaryList) {
      configSummaryList.replaceChildren(...[
        `${configState.wheel} / ${configState.size}″`,
        `${configState.interior} · ${configState.roof}`,
        configState.caliper,
        configState.detail
      ].map((value) => {
        const item = document.createElement('span');
        item.textContent = value;
        return item;
      }));
    }
    selectBy(swatches, 'colorName', configState.color);
    selectBy(wheelOptions, 'wheel', configState.wheelKey);
    selectBy(interiors, 'interior', configState.interiorKey);
    selectBy(packages, 'package', configState.packageKey);
    selectBy(roofs, 'roof', configState.roofKey);
    selectBy(sizes, 'size', configState.size);
    setPressed(calipers, calipers.find((item) => item.dataset.caliper === configState.caliperValue) || calipers[0]);
    selectBy(details, 'detail', configState.detailKey);
    techInputs.forEach((input) => { input.checked = configState.tech.includes(input.dataset.tech); });
    if (save) persistConfig();
    const configuration = { ...configState, tech: [...configState.tech] };
    window.__APEX_CONFIGURATION__ = configuration;
    configurationRevision += 1;
    window.dispatchEvent(new CustomEvent('apex:configuration-change', {
      detail: { configuration, changedPaths: actualChangedPaths, revision: configurationRevision }
    }));
  };

  swatches.forEach((swatch) => swatch.addEventListener('click', () => {
    const colorId = Object.entries(configApi.CATALOG.colors).find(([, value]) => value.colorValue === swatch.dataset.color)?.[0];
    if (commitConfiguration({ ...configState, colorId, color: swatch.dataset.colorName, colorValue: swatch.dataset.color, shadow: swatch.dataset.shadow }, 'colorId')) setPressed(swatches, swatch);
  }));
  wheelOptions.forEach((option) => option.addEventListener('click', () => {
    if (commitConfiguration({ ...configState, wheelKey: option.dataset.wheel || 'a', wheel: option.dataset.wheelName || option.textContent.trim() }, 'wheelKey')) setPressed(wheelOptions, option);
  }));
  interiors.forEach((option) => option.addEventListener('click', () => {
    if (commitConfiguration({ ...configState, interiorKey: option.dataset.interior, interior: option.dataset.interiorName, interiorColor: option.dataset.interiorColor }, 'interiorKey')) setPressed(interiors, option);
  }));
  packages.forEach((option) => option.addEventListener('click', () => {
    if (commitConfiguration({ ...configState, packageKey: option.dataset.package, package: option.dataset.packageName, trimId: option.dataset.package }, 'packageKey')) setPressed(packages, option);
  }));
  roofs.forEach((option) => option.addEventListener('click', () => {
    if (commitConfiguration({ ...configState, roofKey: option.dataset.roof, roof: option.dataset.roofName }, 'roofKey')) setPressed(roofs, option);
  }));
  sizes.forEach((option) => option.addEventListener('click', () => {
    if (commitConfiguration({ ...configState, size: option.dataset.size || '21' }, 'size')) setPressed(sizes, option);
  }));
  calipers.forEach((option) => option.addEventListener('click', () => {
    if (commitConfiguration({ ...configState, caliper: option.dataset.caliperName, caliperValue: option.dataset.caliper }, 'caliperValue')) setPressed(calipers, option);
  }));
  details.forEach((option) => option.addEventListener('click', () => {
    if (commitConfiguration({ ...configState, detailKey: option.dataset.detail, detail: option.dataset.detailName }, 'detailKey')) setPressed(details, option);
  }));
  presetButtons.forEach((button) => button.addEventListener('click', () => {
    const preset = catalogApi?.presets?.[button.dataset.preset];
    const nextConfiguration = buildModelPreset(preset, configState.modelId);
    if (!nextConfiguration) { setStatus('Готовая конфигурация недоступна или содержит несовместимые параметры.'); return; }
    if (commitConfiguration(nextConfiguration, 'preset')) setStatus(`Пресет «${preset.name}» применён.`);
  }));
  techInputs.forEach((input) => input.addEventListener('change', () => {
    const nextTech = techInputs.filter((item) => item.checked).map((item) => item.dataset.tech);
    if (!commitConfiguration({ ...configState, tech: nextTech }, 'tech')) input.checked = !input.checked;
  }));
  $('#config-reset')?.addEventListener('click', () => {
    const resetConfig = getModelDefaultConfig(currentKey) || { ...defaultConfig };
    configState = resetConfig;
    modelConfigurations.set(currentKey, { ...resetConfig, tech: [...resetConfig.tech] });
    selectBy(swatches, 'colorName', resetConfig.color); selectBy(wheelOptions, 'wheel', resetConfig.wheelKey); selectBy(interiors, 'interior', resetConfig.interiorKey); selectBy(packages, 'package', resetConfig.packageKey); selectBy(roofs, 'roof', resetConfig.roofKey); selectBy(sizes, 'size', resetConfig.size); setPressed(calipers, calipers.find((item) => item.dataset.caliper === resetConfig.caliperValue) || calipers[0]); selectBy(details, 'detail', resetConfig.detailKey);
    techInputs.forEach((input) => { input.checked = resetConfig.tech.includes(input.dataset.tech); });
    renderConfiguration(); setStatus('Конфигурация текущей модели сброшена.');
  });
  $('#config-copy')?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(configText()); setStatus('Спецификация скопирована.'); } catch (error) { setStatus('Скопируйте спецификацию вручную: буфер недоступен.'); }
  });
  $('#config-save')?.addEventListener('click', () => {
    const name = window.prompt('Название сборки:', `${models[configState.modelId]?.name || 'APEX'} / ${configState.package}`);
    const saved = name && storageApi?.save(name, configState);
    if (saved) { setStatus(`Сборка «${saved.name}» сохранена.`); renderSavedConfigurations(); } else if (name !== null) setStatus('Сохранение не выполнено. Проверьте название или доступность localStorage.');
  });
  $('#config-export')?.addEventListener('click', () => {
    const payload = storageApi?.exportJSON(configState);
    if (!payload) { setStatus('Экспорт не выполнен: конфигурация недоступна.'); return; }
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'apex-configuration.json'; link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 0); setStatus('JSON-файл конфигурации подготовлен.');
  });
  $('#config-print')?.addEventListener('click', () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) { setStatus('Печать не открыта: разрешите всплывающие окна для отчёта.'); return; }
    const report = printWindow.document;
    report.documentElement.lang = 'ru';
    report.title = `${models[configState.modelId]?.name || 'APEX'} — спецификация конфигурации`;
    const style = report.createElement('style');
    style.textContent = '@page{size:A4;margin:18mm}body{font-family:Arial,sans-serif;color:#172321;line-height:1.45}h1{font-size:25px;margin:0 0 5px}h2{font-size:14px;margin:24px 0 8px;border-bottom:1px solid #cbd5cf;padding-bottom:5px}.meta{color:#60716a;font-size:11px}.warning{margin:16px 0;padding:10px;background:#eef4e8;color:#4f651d;font-size:11px}table{width:100%;border-collapse:collapse;font-size:12px}td{padding:7px 0;border-bottom:1px solid #dce4de}td:last-child{text-align:right;font-weight:700}.total{font-size:18px;text-align:right;margin-top:15px;color:#506c12}';
    report.head.append(style);
    const body = report.body;
    const heading = report.createElement('h1'); heading.textContent = `${models[configState.modelId]?.name || 'APEX'} / конфигурация`; body.append(heading);
    const meta = report.createElement('p'); meta.className = 'meta'; meta.textContent = `Сформировано: ${new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeStyle: 'short' }).format(new Date())}`; body.append(meta);
    const warning = report.createElement('p'); warning.className = 'warning'; warning.textContent = 'Демонстрационный отчёт. Значения стоимости учебные, не являются коммерческим предложением.'; body.append(warning);
    const configHeading = report.createElement('h2'); configHeading.textContent = 'Выбранные параметры'; body.append(configHeading);
    const table = report.createElement('table');
    [['Модель', models[configState.modelId]?.name || 'APEX'], ['Кузов', configState.color], ['Диски', `${configState.wheel} / ${configState.size}″`], ['Интерьер', configState.interior], ['Пакет', configState.package], ['Крыша', configState.roof], ['Суппорты', configState.caliper], ['Детали', configState.detail], ['Технологии', configState.tech.length ? configState.tech.map((key) => key.toUpperCase()).join(', ') : 'БАЗОВЫЙ НАБОР']].forEach(([label, value]) => { const row = report.createElement('tr'); const left = report.createElement('td'); left.textContent = label; const right = report.createElement('td'); right.textContent = value; row.append(left, right); table.append(row); });
    body.append(table);
    const price = pricingApi?.calculatePrice(configState);
    const priceHeading = report.createElement('h2'); priceHeading.textContent = 'Стоимость по категориям'; body.append(priceHeading);
    const priceTable = report.createElement('table');
    price?.breakdown?.forEach((rowData) => { const row = report.createElement('tr'); const left = report.createElement('td'); left.textContent = rowData.label; const right = report.createElement('td'); right.textContent = pricingApi.formatPrice(rowData.amountCents, price.currency); row.append(left, right); priceTable.append(row); });
    body.append(priceTable);
    const total = report.createElement('p'); total.className = 'total'; total.textContent = price?.available ? `Итого: ${pricingApi.formatPrice(price.totalCents, price.currency)}` : 'Итого: недоступно'; body.append(total);
    setTimeout(() => { printWindow.focus(); printWindow.print(); }, 80);
    setStatus('Печатный отчёт открыт. В диалоге браузера выберите «Сохранить в PDF».');
  });
  $('#config-import')?.addEventListener('click', () => importFile?.click());
  importFile?.addEventListener('change', () => {
    const file = importFile.files?.[0]; if (!file) return;
    if (file.size > (storageApi?.MAX_IMPORT_CHARS || 16000)) { setStatus('Импорт отклонён: файл слишком большой.'); importFile.value = ''; return; }
    const reader = new FileReader();
    reader.onload = () => {
      const imported = storageApi?.importJSON(String(reader.result || ''));
      if (imported && commitConfiguration(imported, 'importedConfiguration')) setStatus('JSON-конфигурация импортирована.');
      else setStatus('Импорт отклонён: JSON повреждён, неизвестен или несовместим.');
      importFile.value = '';
    };
    reader.onerror = () => { importFile.value = ''; setStatus('Импорт не выполнен: файл недоступен.'); };
    reader.readAsText(file);
  });
  $('#config-share')?.addEventListener('click', async () => {
    const url = buildShareUrl();
    if (!url) { setStatus('Публичная ссылка недоступна: локальный адрес не публикуется.'); return; }
    try { if (navigator.share) await navigator.share({ title: 'Мой APEX ONE', text: configText(), url }); else await navigator.clipboard.writeText(url); setStatus(navigator.share ? 'Ссылка отправлена.' : 'Ссылка конфигурации скопирована.'); } catch (error) { setStatus('Поделиться не удалось — конфигурация сохранена локально.'); }
  });
  try {
    const storedRaw = localStorage.getItem('apex-config-v12') || '';
    if (storedRaw.length <= (configApi?.MAX_PAYLOAD_CHARS || 16000)) {
      const stored = JSON.parse(storedRaw || 'null');
      const normalized = configApi?.normalizeConfig(stored, defaultConfig);
      if (normalized) configState = normalized;
    }
  } catch (error) { /* Use defaults when storage is blocked or malformed. */ }
  try {
    const encoded = new URLSearchParams(window.location.search).get('config');
    const shared = encoded ? configApi?.decodePayload(encoded, defaultConfig) : null;
    if (shared) configState = shared;
  } catch (error) { /* Ignore malformed shared links and keep the local/default state. */ }
  selectBy(swatches, 'colorName', configState.color); selectBy(wheelOptions, 'wheel', configState.wheelKey); selectBy(interiors, 'interior', configState.interiorKey); selectBy(packages, 'package', configState.packageKey); selectBy(roofs, 'roof', configState.roofKey); selectBy(sizes, 'size', configState.size); setPressed(calipers, calipers.find((item) => item.dataset.caliper === configState.caliperValue) || calipers[0]); selectBy(details, 'detail', configState.detailKey);
  techInputs.forEach((input) => { input.checked = configState.tech.includes(input.dataset.tech); });
  modelConfigurations.set(configState.modelId, { ...configState, tech: [...configState.tech] });
  renderConfiguration({ save: false });
  renderSavedConfigurations();

  // Синхронизирует уже заполненный HTML с данными и оставляет ONE безопасным fallback.
  renderModel(models[configState.modelId] ? configState.modelId : modelKeys[0]);
})();
