class Delivery:
    def __init__(self, km):
        self.km = km

    def price(self):
        return 100 + self.km * 10


class Express(Delivery):
    def __init__(self, km, hours):
        super().__init__(km)
        self.hours = hours

    def price(self):
        return super().price() * 2


class Pickup(Delivery):
    def price(self):
        return 0
