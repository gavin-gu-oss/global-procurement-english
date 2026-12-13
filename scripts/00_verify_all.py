#!/usr/bin/env python3
"""
Step 0 (v4.2.0): release gate. GitHub Actions runs it after 03_build_web_pack.py and stops the
Pages deploy when anything fails. Run it locally before every push:  python3 scripts/00_verify_all.py

 1) Config: 6 characters, each with a voice; the TTS voice maps cover all of them
 2) Episodes: 40/40 scripts, valid JSON, lint 0 ERROR (scripts/lint_scripts.py)
 3) Learning targets: 400 domain words all used in their episode; collocation chunks >= 582 unique
 4) Power-law anchors: at least 5 core finance/procurement words recur in >= 15 episodes
 5) Code: py_compile every script; node --check every JS file and every inline <script> of the single files
 6) Build: web/ and docs/ outputs exist, every asset a page links to exists, service-worker list is complete,
    the phone shell reaches all 13 sections, outputs are up to date with web-src/ and episodes/
 7) Secrets: no API key in a URL (?key=), no key-shaped strings (Google, OpenAI, GitHub, Azure) anywhere;
    plus any words in an untracked local file .public_denylist (one per line, e.g. employer names)
"""

import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

TEXT_EXT = {".py", ".js", ".json", ".html", ".css", ".md", ".yml", ".yaml", ".txt", ".sh", ".webmanifest", ".csv"}
SKIP_DIRS = {".git", "node_modules", "__pycache__", "commute_audio", "line_audio", "audio"}
KEY_PATTERNS = {
    "Google API key": r"AIza[0-9A-Za-z_\-]{35}",
    "OpenAI key": r"sk-[A-Za-z0-9]{20,}",
    "GitHub token": r"gh[pousr]_[A-Za-z0-9]{30,}",
    "key in URL": r"[?&]key=\$?\{",
    "Azure key assignment": r"(?i)(subscription[-_ ]?key|ocp-apim-subscription-key)\s*[:=]\s*['\"][0-9a-f]{32}['\"]",
}


def node_check(js: str, label: str, errors: list) -> None:
    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as tf:
        tf.write(js)
        name = tf.name
    try:
        res = subprocess.run(["node", "--check", name], capture_output=True, text=True)
        if res.returncode != 0:
            errors.append(f"JS syntax error in {label}: {res.stderr.strip()[:300]}")
    except FileNotFoundError:
        errors.append("node is not installed (needed for the JS syntax check)")
    finally:
        Path(name).unlink(missing_ok=True)


def repo_files():
    for p in ROOT.rglob("*"):
        if p.is_file() and not any(part in SKIP_DIRS for part in p.relative_to(ROOT).parts):
            yield p


def main() -> None:
    errors, info = [], []

    # 1. config + voices
    cfg = json.loads((ROOT / "config" / "pipeline_config.json").read_text(encoding="utf-8"))
    chars = cfg.get("characters", {})
    if len(chars) != 6:
        errors.append(f"expected 6 characters in config, found {len(chars)}")
    from tts_engines import EDGE_VOICES, KOKORO_VOICES
    for name, c in chars.items():
        if not c.get("edge_tts_voice"):
            errors.append(f"character {name} has no voice in config")
        if name not in KOKORO_VOICES or name not in EDGE_VOICES:
            errors.append(f"character {name} missing from tts_engines voice maps")
        elif EDGE_VOICES[name] != c.get("edge_tts_voice"):
            errors.append(f"edge voice for {name} differs from config ({EDGE_VOICES[name]} vs {c.get('edge_tts_voice')})")
    info.append(f"Characters: {len(chars)}")

    # 2. episodes + lint
    eps = {}
    for i in range(1, 41):
        ep = f"EP{i:02d}"
        sf = ROOT / "episodes" / ep / f"{ep}_script.json"
        if not sf.exists():
            errors.append(f"missing {sf.relative_to(ROOT)}")
            continue
        try:
            eps[ep] = json.loads(sf.read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            errors.append(f"{ep} invalid JSON: {e}")
    import lint_scripts
    lint_e, lint_w = lint_scripts.run(sorted(eps), quiet=True)
    if lint_e:
        errors.append(f"script lint: {lint_e} ERROR (run python3 scripts/lint_scripts.py)")
    lines = sum(len(e["dialogue"]) for e in eps.values())
    info.append(f"Episodes: {len(eps)}/40 | dialogue lines: {lines} | lint: {lint_e} ERROR, {lint_w} WARN")

    # 3. learning targets
    cat = json.loads((ROOT / "web-src" / "data" / "episodes_catalog.json").read_text(encoding="utf-8"))
    domain = [(c["id"], w) for c in cat for w in c["domain_words"]]
    missing = [f"{e}:{w}" for e, w in domain if e in eps and not lint_scripts.dom_regex(w).search(" ".join(l["en"] for l in eps[e]["dialogue"]))]
    if len(domain) != 400 or missing:
        errors.append(f"domain words {len(domain)} (expect 400), missing in dialogue: {missing[:10]}")
    chunks = [c["chunk"].lower() for e in eps.values() for c in e.get("chunks", [])]
    uniq = len(set(chunks))
    if uniq < 582:
        errors.append(f"unique chunks {uniq} < 582")
    info.append(f"Targets: {len(domain) - len(missing)}/400 domain words + {uniq} unique chunks ({len(chunks)} entries) = {len(domain) - len(missing) + uniq}")

    # 4. power-law anchors
    anchors = ["vendor", "budget", "contract", "savings", "risk", "cost", "audit", "approval", "sla", "compliance", "tco"]
    hits = {a: 0 for a in anchors}
    for e in eps.values():
        low = " ".join(l["en"] for l in e["dialogue"]).lower()
        for a in anchors:
            if re.search(r"(?<![a-z0-9])" + re.escape(a) + r"(?:s|es)?(?![a-z0-9])", low):
                hits[a] += 1
    high = [a for a, v in hits.items() if v >= 15]
    if len(high) < 5:
        errors.append(f"anchor frequency too flat: {hits}")
    info.append(f"Anchors in >=15 episodes: {len(high)} {high}")

    # 5. code
    for py in sorted((ROOT / "scripts").rglob("*.py")):
        try:
            compile(py.read_text(encoding="utf-8"), str(py), "exec")
        except SyntaxError as e:
            errors.append(f"python syntax: {py.relative_to(ROOT)}: {e}")
    for js in sorted((ROOT / "web-src").rglob("*.js")) + sorted((ROOT / "docs").rglob("*.js")):
        src = js.read_text(encoding="utf-8").replace("{{VERSION}}", "0.0.0")
        node_check(src, str(js.relative_to(ROOT)), errors)
    for html in ["web/index.html", "web/mobile.html"]:
        hp = ROOT / html
        if not hp.exists():
            errors.append(f"missing {html} (run scripts/03_build_web_pack.py)")
            continue
        blocks = re.findall(r"<script>\n?(.*?)</script>", hp.read_text(encoding="utf-8"), re.S)
        if len(blocks) < 4:
            errors.append(f"{html}: expected >= 4 inline scripts, found {len(blocks)}")
        node_check("\n;\n".join(blocks), html, errors)

    # 6. build outputs
    pages = {"docs/index.html": ROOT / "docs", "docs/m/index.html": ROOT / "docs" / "m"}
    for rel, base in pages.items():
        p = ROOT / rel
        if not p.exists():
            errors.append(f"missing {rel}")
            continue
        html = p.read_text(encoding="utf-8")
        for ref in re.findall(r'(?:src|href)="([^"#:]+?)(?:\?v=[0-9a-f]+)?"', html):
            if ref.endswith("/"):
                ref += "index.html"
            if not (base / ref).resolve().exists():
                errors.append(f"{rel} links to missing file {ref}")
    sw = (ROOT / "docs" / "sw.js").read_text(encoding="utf-8") if (ROOT / "docs" / "sw.js").exists() else ""
    m = re.search(r"const PRECACHE = (\[.*?\]);", sw, re.S)
    if not m:
        errors.append("docs/sw.js missing or has no PRECACHE list")
    else:
        for ref in json.loads(m.group(1)):
            t = ROOT / "docs" / ref.lstrip("./")
            if ref.endswith("/"):
                t = ROOT / "docs" / ref.lstrip("./") / "index.html"
            if not t.exists():
                errors.append(f"service worker precaches missing file {ref}")
    body = (ROOT / "web-src" / "body.html").read_text(encoding="utf-8")
    tabs = set(re.findall(r'class="tab-btn" data-tab="([a-z]+)"', body))
    mjs = (ROOT / "web-src" / "mobile.js").read_text(encoding="utf-8")
    shell_tabs = set(re.findall(r'\["([a-z]+)", "', mjs))
    if len(tabs) != 13 or tabs - shell_tabs:
        errors.append(f"phone shell does not reach sections: {sorted(tabs - shell_tabs)} (found {len(tabs)} sections)")
    # up to date: rebuild into a temp copy and compare
    import importlib.util
    spec = importlib.util.spec_from_file_location("build", ROOT / "scripts" / "03_build_web_pack.py")
    build = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(build)
    with tempfile.TemporaryDirectory() as td:
        build.WEB, build.DOCS = Path(td) / "web", Path(td) / "docs"
        import contextlib, io
        with contextlib.redirect_stdout(io.StringIO()):
            build.build()
        for rel in ["web/index.html", "web/mobile.html", "docs/index.html", "docs/m/index.html", "docs/sw.js", "docs/assets/data.js", "docs/assets/app.js", "docs/assets/v4_engine.js"]:
            fresh = (Path(td) / rel).read_bytes()
            cur = (ROOT / rel).read_bytes() if (ROOT / rel).exists() else b""
            if fresh != cur:
                errors.append(f"{rel} is out of date: run python3 scripts/03_build_web_pack.py and commit")
    info.append("Build outputs: web/index.html, web/mobile.html, docs/ (desktop + phone + offline cache) up to date")

    # 7. secrets and private words
    deny = []
    dl = ROOT / ".public_denylist"
    if dl.exists():
        deny = [w.strip() for w in dl.read_text(encoding="utf-8").splitlines() if w.strip() and not w.startswith("#")]
    found = []
    for p in repo_files():
        if p.suffix.lower() not in TEXT_EXT or p.name == ".public_denylist" or p.name == "00_verify_all.py":
            continue
        try:
            text = p.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        for label, pat in KEY_PATTERNS.items():
            if re.search(pat, text):
                found.append(f"{label} in {p.relative_to(ROOT)}")
        for w in deny:
            if w.lower() in text.lower():
                found.append(f"denylisted word in {p.relative_to(ROOT)}")
    if found:
        errors.extend(sorted(set(found)))
    info.append(f"Secrets scan: {'clean' if not found else len(found)} | private-word list: {len(deny)} words" + ("" if deny else " (no .public_denylist on this machine)"))

    if errors:
        print("[FAIL] Quality gate failed:")
        for e in errors:
            print("  -", e)
        sys.exit(1)
    print("[PASS] ALL 7 QUALITY GATES PASSED")
    for line in info:
        print("  -", line)


if __name__ == "__main__":
    main()
