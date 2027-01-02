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
    expenses = []
    errors = []
    for number, line in enumerate(lines, start=1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        try:
            expenses.append(Expense.parse(line))
        except ValueError as e:
            errors.append(f"строка {number}: {e}")
    return expenses, errors


def dump(expenses):
    ordered = sorted(expenses, key=lambda e: e.day)
    return "".join(f"{e.day};{e.category};{e.amount};{e.note}\n" for e in ordered)
