def apply_all(value, *functions):
    for fn in functions:
        value = fn(value)
    return value
