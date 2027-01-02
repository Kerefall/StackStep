from dataclasses import dataclass
from datetime import date


@dataclass(frozen=True)
class Expense:
    day: date
    category: str
    amount: int
    note: str = ""

    @classmethod
    def parse(cls, line):
        parts = [p.strip() for p in line.split(";", 3)]
        if len(parts) < 3:
            raise ValueError("нужны дата, категория и сумма")
        day = date.fromisoformat(parts[0])
        category = parts[1].lower()
        amount = int(parts[2])
        if not category:
            raise ValueError("пустая категория")
        if amount <= 0:
            raise ValueError("сумма должна быть больше нуля")
        return cls(day, category, amount, *parts[3:])
