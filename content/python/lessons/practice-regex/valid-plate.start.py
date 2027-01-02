import re


def is_plate(text):
    return bool(re.search(r"\d{3}", text))
