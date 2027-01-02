def raised(old, new):
    return {
        item: price - old[item]
        for item, price in new.items()
        if item in old and price > old[item]
    }
