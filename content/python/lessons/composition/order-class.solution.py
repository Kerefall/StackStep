class Line:
    def __init__(self, price, count):
        self.price = price
        self.count = count

    def total(self):
        return self.price * self.count


class Order:
    def __init__(self, discount=None):
        self.discount = discount
        self.lines = []

    def add(self, line):
        self.lines.append(line)

    def total(self):
        amount = sum(line.total() for line in self.lines)
        if self.discount is not None:
            amount = self.discount.apply(amount)
        return amount
