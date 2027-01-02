from dataclasses import dataclass


@dataclass(frozen=True)
class Sale:
    city: str
    amount: int


def report(sales, top=3):
    return []
