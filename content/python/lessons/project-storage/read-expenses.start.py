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
        return cls(date.fromisoformat(parts[0]), parts[1].lower(), int(parts[2]), *parts[3:])


def read(lines):
    return [Expense.parse(line) for line in lines], []


def dump(expenses):
    return ""
