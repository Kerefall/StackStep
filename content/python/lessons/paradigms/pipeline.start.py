def with_discount(cart, percent):
    for item in cart:
        item["price"] = item["price"] * (100 - percent) / 100
    return cart
