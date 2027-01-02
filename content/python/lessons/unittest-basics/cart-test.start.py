import unittest


class Cart:
    def __init__(self):
        self.prices = []

    def add(self, price):
        if price < 0:
            raise ValueError("цена меньше нуля")
        self.prices.append(price)

    def total(self):
        return sum(self.prices)


class CartTest(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(Cart().total(), 0)
