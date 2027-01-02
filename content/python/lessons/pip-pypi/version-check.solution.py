def is_newer(a, b):
    first = [int(x) for x in a.split(".")]
    second = [int(x) for x in b.split(".")]
    size = max(len(first), len(second))
    first += [0] * (size - len(first))
    second += [0] * (size - len(second))
    return first > second
