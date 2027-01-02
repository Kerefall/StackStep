from pathlib import Path


def logs_size(folder):
    total = 0
    for path in Path(folder).rglob("*.log"):
        total += len(path.read_text(encoding="utf-8"))
    return total
