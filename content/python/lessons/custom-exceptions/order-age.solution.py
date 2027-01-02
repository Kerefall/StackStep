class InvalidOrder(Exception):
    """Заявка заполнена неверно."""


def check_order(order):
    if not order.get("item"):
        raise InvalidOrder("не указан товар")
    if order.get("count", 0) <= 0:
        raise InvalidOrder("количество должно быть больше нуля")
    return True
