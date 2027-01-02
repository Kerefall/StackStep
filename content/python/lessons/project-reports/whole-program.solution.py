def read_items():
    while True:
        line = input()
        if line == "итог":
            return
        yield line


def main():
    totals = {}
    skipped = 0
    for line in read_items():
        try:
            category, amount = line.split()
            totals[category] = totals.get(category, 0) + int(amount)
        except ValueError:
            skipped += 1
    for category, total in sorted(totals.items(), key=lambda p: (-p[1], p[0])):
        print(f"{category:<10}{total:>6}")
    print(f"{'всего':<10}{sum(totals.values()):>6}")
    if skipped:
        print("пропущено:", skipped)


if __name__ == "__main__":
    main()
