import re


def is_plate(text):
    letters = "[АВЕКМНОРСТУХ]"
    return bool(re.fullmatch(letters + r"\d{3}" + letters + r"{2}\d{2,3}", text))
