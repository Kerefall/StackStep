from collections import defaultdict


def best_city(sales):
    totals = defaultdict(int)
    for city, amount in sales:
        totals[city] += amount
    if not totals:
        return None
    return max(totals, key=lambda city: totals[city])
