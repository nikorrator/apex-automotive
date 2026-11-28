# Отчёт по ТЗ: quality profiles и runtime diagnostics

## ЭТАП: 3D-оптимизация — профили качества и диагностика

**СТАТУС: DONE**

### Изучено

Проверены текущий lifecycle `site/showroom.js`, отложенная инициализация Three.js через IntersectionObserver, остановка render loop вне viewport/при скрытой вкладке, procedural model, SVG fallback и новые HTML-controls в `site/index.html`. Отдельно проверено, что в репозитории отсутствуют подтверждённые GLB/GLTF/HDR/EXR-ресурсы: GLB pipeline оставлен только как готовый к будущему ресурсу, без объявления интеграции завершённой.

### Изменённые файлы

- `site/showroom.js` — добавлены профили `low`, `medium`, `ultra`; selector управляет фактическим pixel ratio, tone-mapping exposure и сложностью grid. Добавлен debug lifecycle с query-флагом `?debug=1`, расчётом FPS/frame time через `performance.now()` и чтением `renderer.info.render.calls/triangles`. Диагностика обновляется пакетно примерно два раза в секунду.
- `site/styles.css` — добавлены изолированные стили selector и debug panel в конец файла; исходная CSS-система и responsive media rules сохранены.
- `site/index.html` — использованы существующие controls `#showroom-quality-select` и `#showroom-debug`, добавленные на предыдущем подэтапе.
- `README.md` — добавлено описание runtime-профилей и debug URL.

### Реализовано

- `LOW / STABLE`: pixel ratio 1, сниженная exposure, grid выключен.
- `MEDIUM / ADAPTIVE`: безопасный default, pixel ratio ограничен hardware/device profile, стандартная exposure, grid включён.
- `ULTRA / DETAIL`: pixel ratio до 2, повышенная exposure, grid включён.
- Переход между профилями работает без пересоздания renderer: pixel ratio и runtime settings применяются сразу.
- Antialias не выдаётся за динамически переключаемую настройку: он выбирается только при создании WebGLRenderer. Для смены antialias потребовалось бы контролируемое пересоздание renderer, намеренно не добавленное в этот этап, чтобы не ломать lifecycle и fallback.
- Debug panel по умолчанию скрыта и становится видимой только при `?debug=1`.
- WebGL fallback, reduced-motion fallback, procedural model, optional GLB path, scene controls и synchronisation через `apex:configuration-change` сохранены.

### Проверки

```text
node --check site/showroom.js                 PASS
node tests/configuration.test.cjs             PASS
node tests/catalog-pricing.test.cjs           PASS
node tests/configuration-storage.test.cjs     PASS
git diff --check                             PASS
dangerous API scan                            PASS
markup hooks (quality/debug)                  PASS
CSS media rules / file integrity              PASS
```

### Незавершённое и блокировки

- Полноценная GLB-модель не подключена: в репозитории нет подтверждённого файла с происхождением и лицензией.
- Antialias не переключается live по причинам, указанным выше.
- Browser smoke с реальным WebGL/CDN зависит от доступности Chromium, сети и GPU среды; при их отсутствии штатным результатом остаётся проверяемый SVG fallback.
- QR/share flow отложен до проверки публичного URL и не должен генерировать ссылки для localhost.

### Риски

- `ULTRA` может увеличить GPU-нагрузку на слабых устройствах; default остаётся `MEDIUM`, а `LOW` доступен вручную.
- CDN Three.js/GSAP остаётся внешней runtime-зависимостью; timeout и fallback не дают странице зависнуть бесконечно.
- Metrics из `renderer.info` являются диагностическими показателями текущего renderer, а не универсальным benchmark устройства.
