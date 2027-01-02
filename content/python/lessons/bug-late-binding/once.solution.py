def once(func):
    result = None
    called = False

    def wrapper():
        nonlocal result, called
        if not called:
            result = func()
            called = True
        return result

    return wrapper
