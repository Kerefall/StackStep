from typing import Literal, get_args

Status = Literal["new", "paid", "sent"]


def next_status(status: Status) -> Status | None:
    order = get_args(Status)
    if status not in order:
        raise ValueError(f"неизвестный статус: {status}")
    index = order.index(status)
    if index == len(order) - 1:
        return None
    return order[index + 1]
