class Line:
    def __init__(self, price, count):
        self.price = price
        self.count = count

    def total(self):
        return self.price * self.count


class Order:
    pass
