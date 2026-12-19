"""ARCH-001 / AUD-103: GodLock default port 8080 collides with MirageGrid."""

from __future__ import annotations

import socket

import pytest
import uvicorn

from godlock import cli


def _free_base() -> int:
    for _ in range(50):
        s = socket.socket()
        s.bind(("127.0.0.1", 0))
        base = s.getsockname()[1]
        s.close()
        if base > 65000:
            continue
        held, ok = [], True
        try:
            for p in range(base, base + 3):
                t = socket.socket()
                t.bind(("127.0.0.1", p))
                held.append(t)
        except OSError:
            ok = False
        finally:
            for t in held:
                t.close()
        if ok:
            return base
    pytest.skip("no free port block")


def _occupy(port: int) -> socket.socket:
    s = socket.socket()
    s.bind(("127.0.0.1", port))
    s.listen(1)
    return s


def _capture_run(monkeypatch, seen):
    def fake_run(self, sockets=None):
        seen["port"] = sockets[0].getsockname()[1]

    monkeypatch.setattr(uvicorn.Server, "run", fake_run)


def _run_default(monkeypatch, base):
    seen = {}
    _capture_run(monkeypatch, seen)
    real_choice = cli.cli_port_choice

    def choice(port, default_port, argv=None, env_names=()):
        chosen, fallback = real_choice(port, default_port, argv=argv, env_names=env_names)
        return (base if fallback else chosen), fallback

    monkeypatch.setattr(cli, "cli_port_choice", choice)
    rc = cli.main(["ui"])
    return seen.get("port"), rc


def _run_explicit(monkeypatch, port_arg):
    seen = {}
    _capture_run(monkeypatch, seen)
    rc = cli.main(["ui", "--port", str(port_arg)])
    return seen.get("port"), rc


def test_default_port_used_when_free(monkeypatch, capsys):
    base = _free_base()
    port, rc = _run_default(monkeypatch, base)
    assert rc == 0
    assert port == base
    assert f"Open http://127.0.0.1:{base}/" in capsys.readouterr().out


def test_default_falls_back_when_busy(monkeypatch, capsys):
    base = _free_base()
    blocker = _occupy(base)
    try:
        port, rc = _run_default(monkeypatch, base)
    finally:
        blocker.close()
    assert rc == 0
    assert port == base + 1
    out = capsys.readouterr().out
    assert f"Open http://127.0.0.1:{base + 1}/" in out
    assert f"Port {base} is already in use" in out


def test_explicit_busy_port_fails_closed(monkeypatch, capsys):
    base = _free_base()
    blocker = _occupy(base)
    try:
        port, rc = _run_explicit(monkeypatch, base)
    finally:
        blocker.close()
    assert rc == 1
    assert port is None
    assert "already in use" in capsys.readouterr().err


def test_explicit_free_port_is_used(monkeypatch):
    base = _free_base()
    port, rc = _run_explicit(monkeypatch, base)
    assert rc == 0
    assert port == base


def test_real_uvicorn_serves_on_fallback_port(monkeypatch):
    """End to end: real uvicorn serves on the pre-bound fallback socket."""
    import threading
    import time
    import urllib.request

    base = _free_base()
    blocker = _occupy(base)
    real_choice = cli.cli_port_choice

    def choice(port, default_port, argv=None, env_names=()):
        chosen, fallback = real_choice(port, default_port, argv=argv, env_names=env_names)
        return (base if fallback else chosen), fallback

    monkeypatch.setattr(cli, "cli_port_choice", choice)
    t = threading.Thread(target=lambda: cli.main(["ui"]), daemon=True)
    t.start()
    try:
        body = None
        for _ in range(50):
            try:
                with urllib.request.urlopen(f"http://127.0.0.1:{base + 1}/", timeout=1) as r:
                    body = r.status
                break
            except Exception:
                time.sleep(0.1)
        assert body == 200
    finally:
        blocker.close()
