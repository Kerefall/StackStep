from functools import wraps


def positive(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if any(x <= 0 for x in [*args, *kwargs.values()]):
            raise ValueError("все аргументы должны быть больше нуля")
        return fn(*args, **kwargs)
    return wrapper
