from dataclasses import dataclass


@dataclass
class Item:
    name: str
    price: int
    count: int = 1

    def __post_init__(self):
        if self.price < 0:
            raise ValueError("цена не может быть отрицательной")

    @property
    def total(self):
        return self.price * self.count
