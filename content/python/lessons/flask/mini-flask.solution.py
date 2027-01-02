import re


class App:
    def __init__(self):
        self.routes = []

    def get(self, path):
        pattern = re.sub(r"<\w+>", r"([^/]+)", path)

        def decorator(fn):
            self.routes.append((pattern, fn))
            return fn
        return decorator

    def handle(self, path):
        for pattern, fn in self.routes:
            m = re.fullmatch(pattern, path)
            if m:
                return 200, fn(*m.groups())
        return 404, "не найдено"
