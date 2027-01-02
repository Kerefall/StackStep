def best_pay(pay):
    before, best = 0, 0
    for x in pay:
        before, best = best, max(best, before + x)
    return best
