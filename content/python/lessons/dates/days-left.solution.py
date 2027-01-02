from datetime import datetime


def days_between(a, b):
    first = datetime.strptime(a, "%d.%m.%Y")
    second = datetime.strptime(b, "%d.%m.%Y")
    return (second - first).days
