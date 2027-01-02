from contextlib import contextmanager


@contextmanager
def section(log, name):
    log.append("+" + name)
    try:
        yield
    finally:
        log.append("-" + name)
