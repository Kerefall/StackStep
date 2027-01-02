from itertools import combinations


def gift_pair(prices, budget):
    for a, b in combinations(prices, 2):
        if a + b == budget:
            return a, b
    return None
