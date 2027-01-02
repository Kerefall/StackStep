def price_with_discount(price, percent):
    price = price - price * percent / 100
    return price


def order_total(prices, percent):
    total = 0
    for price in prices:
        total += price_with_discount(price, percent)
    return total
