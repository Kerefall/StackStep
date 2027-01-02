from functools import cache


def can_pay(amount, coins):
    @cache
    def solve(rest):
        if rest == 0:
            return True
        return any(c <= rest and solve(rest - c) for c in coins)

    return solve(amount)
