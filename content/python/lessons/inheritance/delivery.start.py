class Delivery:
    def __init__(self, km):
        self.km = km

    def price(self):
        return 100 + self.km * 10

# Опишите Express и Pickup
