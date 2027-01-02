def knapsack(items, capacity):
    total = 0
    for weight, value in sorted(items, key=lambda x: -x[1]):
        if weight <= capacity:
            capacity -= weight
            total += value
    return total
