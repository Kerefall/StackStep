def drop_empty(stock):
    for name in stock:
        if stock[name] == 0:
            del stock[name]
    return stock
