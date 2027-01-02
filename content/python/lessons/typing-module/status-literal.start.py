from typing import Literal, get_args

Status = Literal["new"]


def next_status(status: Status) -> Status | None:
    return status
