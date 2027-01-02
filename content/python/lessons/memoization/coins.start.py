def can_pay(amount, coins):
    return any(amount % c == 0 for c in coins)
