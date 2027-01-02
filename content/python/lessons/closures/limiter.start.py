def make_limiter(limit):
    def allow():
        return True
    return allow
