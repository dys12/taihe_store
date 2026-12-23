#!/usr/bin/env python3
"""Serve the local APK with an Android package MIME type.

Run from the project root, then open the printed URL on the phone:
    python3 scripts/serve_apk.py
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote
import socket

ROOT = Path(__file__).resolve().parent.parent
APK_NAME = "手表ppg测量.apk"


class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      ".apk": "application/vnd.android.package-archive"}

    def end_headers(self):
        if self.path.split("?", 1)[0].endswith(".apk"):
            self.send_header(
                "Content-Disposition",
                f"attachment; filename*=UTF-8''{quote(APK_NAME)}",
            )
            self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()


def local_ip():
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        sock.connect(("8.8.8.8", 80))
        return sock.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        sock.close()


if __name__ == "__main__":
    import os
    os.chdir(ROOT)
    server = ThreadingHTTPServer(("0.0.0.0", 8000), Handler)
    print(f"电脑打开: http://127.0.0.1:8000/apk-download.html")
    print(f"手机打开: http://{local_ip()}:8000/apk-download.html")
    print("按 Ctrl+C 停止")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
