(() => {
  'use strict';

  const source = window.APEX_CATALOG;
  if (!source) return;
  const { catalog } = source;

  const calculatePrice = (configuration) => {
    const model = catalog.models?.[configuration.modelId] || catalog.model;
    const rows = [
      ['Модель', model.basePriceCents],
      ['Цвет кузова', catalog.colors[configuration.colorId]?.priceCents],
      ['Диски', catalog.wheels[configuration.wheelKey]?.priceCents],
      ['Интерьер', catalog.interiors[configuration.interiorKey]?.priceCents],
      ['Пакет отделки', catalog.packages[configuration.packageKey]?.priceCents],
      ['Крыша', catalog.roofs[configuration.roofKey]?.priceCents],
      ['Размер дисков', catalog.sizes[configuration.size]?.priceCents],
      ['Суппорты', catalog.calipers[configuration.caliperValue]?.priceCents],
      ['Детали кузова', catalog.details[configuration.detailKey]?.priceCents]
    ];
    configuration.tech.forEach((id) => rows.push([catalog.tech[id]?.name || id, catalog.tech[id]?.priceCents]));
    if (rows.some(([, amount]) => !Number.isSafeInteger(amount))) return { available: false, currency: 'EUR', demo: true, breakdown: [], totalCents: null };
    return {
      available: true,
      currency: 'EUR',
      demo: model.priceMode === 'demo',
      breakdown: rows.map(([label, amount]) => ({ label, amountCents: amount })),
      totalCents: rows.reduce((sum, [, amount]) => sum + amount, 0)
    };
  };

  const formatPrice = (amountCents, currency = 'EUR') => new Intl.NumberFormat('ru-RU', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amountCents / 100);
  window.APEX_PRICING = Object.freeze({ calculatePrice, formatPrice });
})();
