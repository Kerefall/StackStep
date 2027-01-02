class Commands:
    def __init__(self):
        self._handlers = {}

    def command(self, name):
        def decorator(fn):
            self._handlers[name] = fn
            return fn
        return decorator

    def run(self, name, *args):
        if name not in self._handlers:
            return f"неизвестная команда: {name}"
        return self._handlers[name](*args)
