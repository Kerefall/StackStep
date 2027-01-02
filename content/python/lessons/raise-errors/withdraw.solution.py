def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError("сумма должна быть больше нуля")
    if amount > balance:
        raise ValueError(f"недостаточно средств: есть {balance}, нужно {amount}")
    return balance - amount
