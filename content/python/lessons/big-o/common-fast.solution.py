def common(a, b):
    known = set(b)
    return [x for x in a if x in known]
