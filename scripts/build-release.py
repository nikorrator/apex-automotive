#!/usr/bin/env python3
"""Build a self-contained release from generated project media, without storing credentials."""
from __future__ import annotations

import json
import os
from pathlib import Path
import shutil
import urllib.parse
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "build"
STAGE = OUT / "apex-release"
BATCH = "async-images/XkNVUUx3DOPLvY7QtIjeJZ"
FILES = {1: "hero.webp", 2: "model-one.webp", 3: "model-gt.webp", 4: "model-x.webp", 5: "technology.webp"}
RELEASE_VERSION = os.environ.get("APEX_RELEASE_VERSION", "1.0.0").lstrip("v")


def fetch_image(key: str) -> bytes:
    base = os.environ.get("MANUS_API_URL", "").rstrip("/")
    token = os.environ.get("MANUS_API_KEY", "")
    if not base or not token:
        raise RuntimeError("Для экспорта изображений в окружении проекта нужны MANUS_API_URL и MANUS_API_KEY.")
    url = base + "/v1/storage/presign/get?" + urllib.parse.urlencode({"path": key})
    request = urllib.request.Request(url, headers={"Authorization": "Bearer " + token})
    with urllib.request.urlopen(request, timeout=30) as response:
        payload = json.load(response)
    signed = payload.get("url")
    if not signed:
        raise RuntimeError("Сервис хранилища не вернул ссылку для скачивания.")
    with urllib.request.urlopen(signed, timeout=60) as response:
        data = response.read(25_000_001)
    # Small or non-WebP responses may be a placeholder/error, not production art.
    if len(data) < 25_000 or len(data) > 25_000_000 or data[:4] != b"RIFF" or data[8:12] != b"WEBP":
        raise RuntimeError("Изображение ещё не готово или имеет неожиданный формат; архив не создан.")
    return data


def main() -> None:
    if STAGE.exists():
        shutil.rmtree(STAGE)
    (STAGE / "site" / "assets").mkdir(parents=True)
    shutil.copytree(ROOT / "site", STAGE / "site", dirs_exist_ok=True)
    for index, name in FILES.items():
        data = fetch_image(f"{BATCH}/image-{index}.webp")
        (STAGE / "site" / "assets" / name).write_bytes(data)
        print(f"Подготовлен файл {name}: {len(data)} байт")
    for name in ("index.html", "styles.css", "app.js"):
        path = STAGE / "site" / name
        text = path.read_text(encoding="utf-8")
        for index, image_name in FILES.items():
            text = text.replace(f"/manus-storage/{BATCH}/image-{index}.webp", f"assets/{image_name}")
        if "/manus-storage/" in text:
            raise RuntimeError(f"В {name} осталась ссылка на Manus Storage.")
        path.write_text(text, encoding="utf-8")
    (STAGE / "README.md").write_text(
        f"# APEX — готовая статическая версия {RELEASE_VERSION}\n\n"
        "Все изображения включены в архив. Запуск из папки релиза:\n\n"
        "```bash\ncd site\npython3 -m http.server 3000\n```\n\n"
        "Откройте http://localhost:3000. Можно использовать любой статический хостинг, "
        "указав папку `site` в качестве корня. Необходимы интернет-соединение для Google Fonts "
        "или системные запасные шрифты; ключи API и сервер приложения не нужны.\n\n"
        "Автомобили и показатели вымышлены. Исходники, принципы интерфейса и документация "
        "находятся в репозитории проекта.\n", encoding="utf-8"
    )
    archive = OUT / f"apex-v{RELEASE_VERSION}.zip"
    with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
        for path in sorted(STAGE.rglob("*")):
            if path.is_file():
                zf.write(path, Path(f"apex-v{RELEASE_VERSION}") / path.relative_to(STAGE))
    print(f"Готово: {archive}")


if __name__ == "__main__":
    main()
