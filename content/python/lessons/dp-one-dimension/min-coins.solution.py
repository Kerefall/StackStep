def min_coins(amount, coins):
    best = [0] + [None] * amount
    for total in range(1, amount + 1):
        options = [best[total - c] for c in coins if c <= total and best[total - c] is not None]
        if options:
            best[total] = min(options) + 1
    return -1 if best[amount] is None else best[amount]
