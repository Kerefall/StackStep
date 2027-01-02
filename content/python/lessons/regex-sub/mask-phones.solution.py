import re


def mask(text):
    return re.sub(r"\+7 \d{3} \d{3}-\d{2}-(\d{2})", r"+7 *** ***-**-\1", text)
