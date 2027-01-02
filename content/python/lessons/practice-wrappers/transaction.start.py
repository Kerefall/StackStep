from contextlib import contextmanager


@contextmanager
def transaction(data):
    yield data
