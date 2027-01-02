def can_split(weights):
    total = sum(weights)
    if total % 2:
        return False
    reachable = {0}
    for weight in weights:
        reachable |= {s + weight for s in reachable if s + weight <= total // 2}
    return total // 2 in reachable
