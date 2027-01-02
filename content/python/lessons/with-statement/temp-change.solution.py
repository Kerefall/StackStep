class Override:
    def __init__(self, settings, key, value):
        self.settings = settings
        self.key = key
        self.value = value

    def __enter__(self):
        self.existed = self.key in self.settings
        self.old = self.settings.get(self.key)
        self.settings[self.key] = self.value
        return self

    def __exit__(self, exc_type, exc, tb):
        if self.existed:
            self.settings[self.key] = self.old
        else:
            del self.settings[self.key]
        return False
