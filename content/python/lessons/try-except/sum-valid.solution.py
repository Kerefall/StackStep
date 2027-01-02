def sum_valid(items):
    total = 0
    for item in items:
        try:
            total += float(item)
        except ValueError:
            continue
    return total
