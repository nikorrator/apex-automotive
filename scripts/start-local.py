#!/usr/bin/env python3
"""Start APEX locally with the standard library only."""
from __future__ import annotations

import http.server
import os
from pathlib import Path
import socket
import socketserver
import threading
import webbrowser

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
PREFERRED_PORT = int(os.environ.get("APEX_PORT", "3000"))


def free_port(start: int) -> int:
    for port in range(start, start + 20):
        with socket.socket() as sock:
            try:
                sock.bind(("127.0.0.1", port))
            except OSError:
                continue
            return port
    raise RuntimeError("Не удалось найти свободный порт в диапазоне 3000–3019.")


def main() -> None:
    if not SITE.is_dir():
        raise SystemExit(f"Не найдена папка сайта: {SITE}")
    port = free_port(PREFERRED_PORT)
    handler = lambda *args, **kwargs: http.server.SimpleHTTPRequestHandler(*args, directory=str(SITE), **kwargs)
    with socketserver.ThreadingTCPServer(("127.0.0.1", port), handler) as server:
        server.daemon_threads = True
        url = f"http://127.0.0.1:{port}/"
        print(f"APEX запущен: {url}")
        print("Остановить сервер: Ctrl+C или закройте это окно.")
        threading.Timer(0.35, lambda: webbrowser.open(url)).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nAPEX остановлен.")


if __name__ == "__main__":
    main()
