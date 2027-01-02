def cart_total(prices, counts):
    total = 0
    for price, count in zip(prices, counts):
        total += price * count
    return total
