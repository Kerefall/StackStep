from collections import Counter


def totals(items):
    sums = Counter()
    for category, amount in items:
        sums[category] += amount
    return dict(sorted(sums.items(), key=lambda p: (-p[1], p[0])))


def over_limit(items, limits):
    return {
        category: total - limits[category]
        for category, total in totals(items).items()
        if category in limits and total > limits[category]
    }
