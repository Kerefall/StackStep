def make_multipliers(factors):
    result = []
    for factor in factors:
        result.append(lambda x: x * factor)
    return result
