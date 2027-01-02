def is_sorted(items):
    it = iter(items)
    previous = next(it, None)
    for current in it:
        if current < previous:
            return False
        previous = current
    return True
