from datetime import datetime


def hello(name):
    if datetime.now().hour < 12:
        return f"Доброе утро, {name}"
    return f"Добрый день, {name}"
