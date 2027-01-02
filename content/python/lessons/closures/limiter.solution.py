def make_limiter(limit):
    used = 0

    def allow():
        nonlocal used
        if used >= limit:
            return False
        used += 1
        return True

    return allow
