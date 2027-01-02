def count_lines(path):
    count = 0
    try:
        with open(path, encoding="utf-8") as f:
            for line in f:
                if line.strip():
                    count += 1
    except FileNotFoundError:
        return 0
    return count
