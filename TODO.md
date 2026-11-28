# Результаты проекта

- [x] Кинематографичный главный экран с выразительной автомобильной визуализацией и переходом к содержимому сайта.
- [x] Подборка концептуальных автомобилей с работающим интерактивным просмотром моделей.
- [x] Раздел об автомобильных технологиях, дизайне и характере движения; вымышленные характеристики явно обозначены как концептуальные.
- [x] Плавные переходы, анимации при прокрутке и интерактивные элементы интерфейса.
- [x] Адаптивная вёрстка для компьютеров, планшетов и смартфонов с поддержкой уменьшения анимации и клавиатуры.
- [x] Описание проекта и техническая документация по запуску, архитектуре и подготовке автономного архива.
- [x] Отдельный репозиторий GitHub с описанием проекта и готовой версией в Releases.
- [x] Интерактивный конфигуратор APEX ONE с real-time кастомизацией цвета кузова и дизайна дисков.
- [x] Полная система персонализации v1.2.0: интерьерные темы Obsidian / Arctic / Terra / Carbon, пакеты Urban / Track / Signature / Night, крыша Standard / Panoramic, размеры дисков 20″ / 21″ / 22″, цвет тормозных суппортов и дополнительные технологические опции.
- [x] Итоговая карточка конфигурации с локальным сохранением, сбросом, копированием спецификации и ссылкой через Web Share API.
- [x] Упрощённый локальный запуск без Node/npm: `start.bat`, `start.command`, `start.sh` и общий Python launcher с автоматическим открытием браузера.
- [x] Автономные изображения в `site/assets/` и документация профессионального 3D-фундамента на базе Vite, TypeScript и Three.js.
- [x] Digital Garage v2.0.0: Three.js procedural APEX ONE, GSAP + ScrollTrigger, сцены DAYLIGHT / NIGHT DRIVE / TRACK, camera rig, quality-профиль, GLB-ready слот и встроенный 2D/SVG fallback.
- [x] Resilience polish: timeout CDN, пауза render loop в скрытой вкладке, обработка потери WebGL-контекста и aria-live статусы showroom.
- [x] 3D personalization bridge: синхронизация цвета кузова, интерьера, акцентов и lighting из конфигуратора, optional GLTFLoader для `assets/apex-one.glb` и лёгкий cinematic post-processing overlay.
- [x] Quality-preserving performance pass: lazy init showroom near viewport, pause/resume render loop вне viewport, CDN preconnect и async image decoding без снижения визуального quality-профиля.
