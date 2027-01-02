def make_multipliers(factors):
    result = []
    for factor in factors:
        result.append(lambda x, factor=factor: x * factor)
    return result
