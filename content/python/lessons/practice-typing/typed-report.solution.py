from dataclasses import dataclass


@dataclass(frozen=True)
class Sale:
    city: str
    amount: int


def report(sales: list[Sale], top: int = 3) -> list[tuple[str, int]]:
    totals: dict[str, int] = {}
    for sale in sales:
        totals[sale.city] = totals.get(sale.city, 0) + sale.amount
    return sorted(totals.items(), key=lambda p: (-p[1], p[0]))[:top]
