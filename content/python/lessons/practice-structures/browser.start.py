class Browser:
    def __init__(self, page):
        self.page = page

    def visit(self, page):
        self.page = page
        return self.page

    def back(self):
        return self.page

    def forward(self):
        return self.page
