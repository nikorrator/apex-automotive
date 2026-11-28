# Отчёт по ТЗ: унификация каталога и validator

## ЭТАП: 2B — единый источник option metadata

**СТАТУС: DONE**

`site/catalog.js` теперь содержит коммерчески нейтральный каталог с ценами и отдельный `schema`-view для нормализатора. `site/configuration.js` больше не хранит собственную копию цветов, дисков, интерьеров, пакетов, крыш, деталей, суппортов и размеров. Validator получает допустимые IDs и display metadata из `window.APEX_CATALOG.schema`.

Pricing продолжает использовать тот же `window.APEX_CATALOG.catalog`, поэтому IDs для валидации и расчёта стоимости проверяются тестом на совпадение. При отсутствии каталога validator завершает инициализацию безопасно, без каскадной ошибки приложения.

### Проверки

```text
node --check site/catalog.js       PASS
node --check site/configuration.js PASS
node --check site/app.js           PASS
node tests/configuration.test.cjs  PASS
node tests/catalog-pricing.test.cjs PASS
node tests/configuration-storage.test.cjs PASS
git diff --check                    PASS
Chromium smoke                      PASS
```

### Остаточные ограничения

HTML пока содержит статические кнопки опций для сохранения доступной разметки и визуального дизайна. Полная генерация option UI из каталога потребовала бы отдельной миграции DOM и accessibility-проверок; это следующий возможный этап. GLB, QR и CI не затронуты.
