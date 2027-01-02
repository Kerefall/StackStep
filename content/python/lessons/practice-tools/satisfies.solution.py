import operator

SIGNS = {
    ">=": operator.ge,
    "<=": operator.le,
    "==": operator.eq,
    ">": operator.gt,
    "<": operator.lt,
}


def to_numbers(version):
    return tuple(int(x) for x in version.split("."))


def satisfies(version, condition):
    if not condition:
        return True
    for part in condition.split(","):
        for sign, compare in SIGNS.items():
            if part.startswith(sign):
                if not compare(to_numbers(version), to_numbers(part[len(sign):])):
                    return False
                break
    return True
