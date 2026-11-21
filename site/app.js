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
      image: '/manus-storage/async-images/XkNVUUx3DOPLvY7QtIjeJZ/image-2.webp',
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
      image: '/manus-storage/async-images/XkNVUUx3DOPLvY7QtIjeJZ/image-3.webp',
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
      image: '/manus-storage/async-images/XkNVUUx3DOPLvY7QtIjeJZ/image-4.webp',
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
  const modelButtons = $$('[data-model]');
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
  const configColorName = $('#config-color-name');
  const configWheelName = $('#config-wheel-name');
  const configSummary = $('#config-summary');
  const swatches = $$('.swatch');
  const wheelOptions = $$('.wheel-option');
  let configState = { color: 'ТИТАН', wheel: 'AERO / 01' };

  const setPressed = (items, active) => items.forEach((item) => {
    item.classList.toggle('is-active', item === active);
    item.setAttribute('aria-pressed', String(item === active));
  });

  const renderConfiguration = () => {
    setText(configColorName, configState.color);
    setText(configWheelName, configState.wheel);
    setText(configSummary, `${configState.color} · ${configState.wheel}`);
  };

  swatches.forEach((swatch) => {
    swatch.addEventListener('click', () => {
      if (!configPreview) return;
      configPreview.style.setProperty('--car-color', swatch.dataset.color || '#d8dde0');
      configPreview.style.setProperty('--car-shadow', swatch.dataset.shadow || '#657077');
      configState.color = swatch.dataset.colorName || 'ТИТАН';
      setPressed(swatches, swatch);
      renderConfiguration();
    });
  });

  wheelOptions.forEach((option) => {
    option.addEventListener('click', () => {
      const wheel = option.dataset.wheel;
      if (!configPreview || !wheel) return;
      configPreview.dataset.wheel = wheel;
      configState.wheel = option.textContent.trim();
      setPressed(wheelOptions, option);
      renderConfiguration();
    });
  });

  renderConfiguration();

  // Синхронизирует уже заполненный HTML с данными и оставляет ONE безопасным fallback.
  renderModel(models[currentKey] ? currentKey : modelKeys[0]);
})();
