class Card:
    def __init__(self, pin):
        self._pin = pin
        self._errors = 0

    def check(self, pin):
        if self._errors >= 3:
            return False
        if pin == self._pin:
            self._errors = 0
            return True
        self._errors += 1
        return False
