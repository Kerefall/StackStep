class Browser:
    def __init__(self, page):
        self.page = page
        self._back = []
        self._forward = []

    def visit(self, page):
        self._back.append(self.page)
        self._forward.clear()
        self.page = page
        return self.page

    def back(self):
        if self._back:
            self._forward.append(self.page)
            self.page = self._back.pop()
        return self.page

    def forward(self):
        if self._forward:
            self._back.append(self.page)
            self.page = self._forward.pop()
        return self.page
