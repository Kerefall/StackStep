from collections import Counter


def summary(path):
    counts = Counter()
    with open(path, encoding="utf-8") as f:
        for line in f:
            parts = line.strip().split(" ", 2)
            if len(parts) == 3:
                counts[parts[1]] += 1
    return dict(counts)
