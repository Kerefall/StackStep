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
    def setUp(self):
        self.cart = Cart()

    def test_empty(self):
        self.assertEqual(self.cart.total(), 0)

    def test_total(self):
        self.cart.add(100)
        self.cart.add(50)
        self.assertEqual(self.cart.total(), 150)

    def test_negative(self):
        with self.assertRaises(ValueError):
            self.cart.add(-1)
