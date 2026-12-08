(() => {
  'use strict';

  const STORAGE_KEY = 'apex-configurations-v1';
  const MAX_SAVED = 12;
  const MAX_IMPORT_CHARS = 16000;
  const api = window.APEX_CONFIG_API;
  const catalog = window.APEX_CATALOG;
  if (!api || !catalog) return;

  const validConfiguration = (value) => {
    const normalized = api.normalizeConfig(value, value);
    return normalized && catalog.checkCompatibility(normalized).valid ? normalized : null;
  };
  const read = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || '[]';
      if (raw.length > MAX_IMPORT_CHARS * 2) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map((item) => {
        if (!item || typeof item !== 'object' || typeof item.id !== 'string' || typeof item.name !== 'string') return null;
        const configuration = validConfiguration(item.configuration);
        const timestamp = Number(item.createdAt);
        const createdAt = Number.isFinite(timestamp) && Math.abs(timestamp) <= 8640000000000000 ? timestamp : Date.now();
        return configuration ? { id: item.id.slice(0, 80), name: item.name.slice(0, 80), createdAt, configuration } : null;
      }).filter(Boolean).slice(0, MAX_SAVED);
    } catch (error) { return []; }
  };
  const write = (items) => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_SAVED))); return true; } catch (error) { return false; }
  };
  const id = () => globalThis.crypto?.randomUUID?.() || `config-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const save = (name, configuration) => {
    const normalized = validConfiguration(configuration);
    const safeName = String(name || '').trim().slice(0, 80);
    if (!normalized || !safeName) return null;
    const items = read().filter((item) => item.name !== safeName);
    const item = { id: id(), name: safeName, createdAt: Date.now(), configuration: normalized };
    return write([item, ...items]) ? item : null;
  };
  const remove = (itemId) => write(read().filter((item) => item.id !== itemId));
  const exportJSON = (configuration) => JSON.stringify({ format: 'apex-configuration', schemaVersion: 2, exportedAt: new Date().toISOString(), configuration: validConfiguration(configuration) }, null, 2);
  const importJSON = (text) => {
    if (typeof text !== 'string' || text.length > MAX_IMPORT_CHARS) return null;
    try {
      const payload = JSON.parse(text);
      const candidate = payload?.format === 'apex-configuration' ? payload.configuration : payload;
      return validConfiguration(candidate);
    } catch (error) { return null; }
  };

  window.APEX_STORAGE = Object.freeze({ STORAGE_KEY, MAX_SAVED, read, save, remove, exportJSON, importJSON });
})();
