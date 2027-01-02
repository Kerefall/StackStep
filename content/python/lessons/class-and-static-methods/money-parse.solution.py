class Money:
    def __init__(self, rub, kop):
        self.rub = rub
        self.kop = kop

    @classmethod
    def parse(cls, text):
        rub, _, kop = text.partition(".")
        return cls(int(rub), int(kop or 0))
