def with_discount(cart, percent):
    return [
        {**item, "price": item["price"] * (100 - percent) / 100}
        for item in cart
    ]
