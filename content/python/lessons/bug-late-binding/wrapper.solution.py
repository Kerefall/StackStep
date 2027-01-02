def logged(log):
    def decorator(func):
        def wrapper(*args):
            log.append(func.__name__)
            return func(*args)
        return wrapper
    return decorator
