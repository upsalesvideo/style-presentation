# -*- coding: utf-8 -*-
"""
build_notes_txt.py — плоский текст подсказок докладчику из project.json.
Нужен для создания НАТИВНОГО Google Doc: текст грузится в Drive `create_file` как text/plain
(contentMimeType=text/plain) и автоматически конвертируется в редактируемый Google Документ.

Запуск:  python build_notes_txt.py project.json   # печатает текст и пишет Подсказки_<name>.txt
"""
import os
import sys
import json

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass


def main():
    if len(sys.argv) < 2:
        sys.exit("Использование: python build_notes_txt.py project.json")
    with open(sys.argv[1], "r", encoding="utf-8") as f:
        cfg = json.load(f)
    slides = sorted(cfg.get("slides", []), key=lambda s: s["num"])

    lines = []
    lines.append((cfg.get("subtitle") or "").upper())
    lines.append(cfg.get("project_name") or "Презентация")
    lines.append("Текстовые подсказки докладчику")
    lines.append("")
    for s in slides:
        lines.append("СЛАЙД %s. %s" % (s["num"], s.get("title", "")))
        if s.get("on_slide"):
            lines.append("На слайде: " + s["on_slide"])
        if s.get("narration"):
            lines.append("Что говорить: " + s["narration"])
        if isinstance(s.get("example"), list) and s["example"]:
            lines.append((s.get("example_label") or "Текст:"))
            for ex in s["example"]:
                lines.append("  • " + ex)
        lines.append("")
    text = "\n".join(lines)

    safe = "".join(c for c in (cfg.get("project_name") or "presentation")
                   if c not in '\\/:*?"<>|')
    out = os.path.join(cfg["out_dir"], "Подсказки_" + safe + ".txt")
    with open(out, "w", encoding="utf-8") as f:
        f.write(text)
    print(text)
    print("\n---\nOK: %s" % out)


if __name__ == "__main__":
    main()
