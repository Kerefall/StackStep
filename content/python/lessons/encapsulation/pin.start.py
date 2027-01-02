class Card:
    def __init__(self, pin):
        self._pin = pin

    def check(self, pin):
        return pin == self._pin
