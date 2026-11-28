# Отчёт по ТЗ: повторный аудит и P0-безопасность

## ЭТАП: 0 — повторный аудит

**СТАТУС: DONE**

### 1. Что изучено

- Актуальная ветка `main`, рабочее дерево и последние коммиты.
- Структура `/home/ubuntu/apexauto`, `README.md`, `INSTALL.md`, `docs/ARCHITECTURE.md`, `site/index.html`, `site/app.js`, `site/showroom.js`.
- Оставшаяся часть ТЗ в `/home/ubuntu/upload/APEX_Automotive_Development_Guide_RU.md`, строки 1501–1757, включая Definition of Done, этапы и матрицу приоритетов.
- Поиск URL/localStorage, HTML-инъекций, динамического кода, таймеров и ресурсов GLB/GLTF/HDR/EXR.

### 2. Подтверждённая карта и дефекты

- Стек: статический HTML/CSS/ES2020 vanilla JS; npm, package-lock и сборщик отсутствуют.
- Запуск: `start.sh`, `start.bat`, `start.command`, `scripts/start-local.py`.
- Three.js/GSAP/ScrollTrigger подключаются с CDN; процедурная модель и fallback присутствуют.
- GLB/GLTF/HDR/EXR в актуальном `site/` отсутствуют. Полноценная GLB-интеграция не может быть объявлена завершённой.
- P0-дефект: `configSummaryList.innerHTML` получал значения конфигурации.
- P0-дефект: URL и localStorage использовали поверхностное `{...defaultConfig, ...payload}` без allowlist-нормализации.
- Автоматизированных тестов до этого этапа не было.

## ЭТАП: 1 — безопасность и стабильность

**СТАТУС: DONE**

### 1. Что изменено

- `site/configuration.js` — allowlist-каталог, схема `2`, legacy-нормализация, декодирование URL, лимит payload 16 000 символов.
- `site/app.js` — безопасный DOM-рендер summary, валидация localStorage/URL до применения, стабильный event payload с `configuration`, `changedPaths`, `revision`.
- `site/showroom.js` — чтение нормализованной конфигурации из нового event payload с backward-compatible fallback.
- `site/index.html` — подключение валидатора перед приложением.
- `tests/configuration.test.cjs` — negative unit-тесты.
- `docs/CONFIGURATION_SCHEMA.md` — документированный контракт схемы.

### 2. Исправленные дефекты

- Импортируемые строки больше не вставляются как HTML.
- XSS-like display-значения канонизируются по стабильному ID либо отклоняются; payload не может заменить текст DOM.
- Неизвестные ключи, неверные версии, неподдерживаемые размеры/технологии, дубликаты технологий и oversized URL отклоняются.
- Повреждённое localStorage не ломает страницу и не блокирует использование defaults.
- Legacy-сохранения формата `apex-config-v12` без `schemaVersion` восстанавливаются при валидных значениях.
- 3D получает только нормализованное состояние через событие.

### 3. Реально реализованные функции

- Единый нормализатор для localStorage и URL.
- Стабильная схема `schemaVersion: 2`, `modelId`, `trimId` и option IDs.
- DOM summary через `createElement`/`textContent`/`replaceChildren`.
- Revision и изменившиеся top-level paths в событии `apex:configuration-change`.

### 4. Проверки

- `node --check site/configuration.js` — PASS.
- `node --check site/app.js` — PASS.
- `node --check site/showroom.js` — PASS.
- `node tests/configuration.test.cjs` — PASS.
- `git diff --check` — PASS.
- Headless Chromium через локальный HTTP-сервер — PASS; DOM загрузился, summary присутствует, XSS-like markup не появился.
- `grep` по `site/` для `innerHTML`, `insertAdjacentHTML`, `outerHTML`, `document.write`, `eval`, `new Function` — совпадений нет.

### 5. Что не завершено

- Каталог с полноценными правилами `requires/excludes/oneOf` — NOT STARTED.
- Реальный расчёт цены и маркировка демонстрационных цен — NOT STARTED.
- CRUD сохранённых сборок, сравнение, JSON/PDF/QR — NOT STARTED.
- Легальная GLB-модель — BLOCKED: ресурса и сведений о лицензии нет.
- Полноценные Playwright-сценарии и CI — NOT STARTED.

### 6. Блокировки и внешние ресурсы

- Для GLB нужен отдельный подтверждённый ресурс с происхождением, лицензией и документированными node/material IDs.
- CDN Three.js/GSAP остаются внешней runtime-зависимостью 3D-шоурума; статический fallback сохраняется.

### 7. Остаточные риски

- Текущие UI-обработчики ещё используют legacy-поля внутри совместимого состояния; следующий этап должен перевести обновления на единый update pipeline без дублирования.
- `schemaVersion` уже нормализуется, но отдельная миграционная таблица для будущих версий пока не нужна и не создана.

### 8. Следующий этап

Внести data-driven каталог и отдельные чистые модули совместимости/цены, не добавляя вымышленные коммерческие значения без явной маркировки.
