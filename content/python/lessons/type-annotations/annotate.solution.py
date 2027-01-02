def line(name: str, price: float, count: int = 1) -> str:
    return f"{name}: {price * count:.2f}"
