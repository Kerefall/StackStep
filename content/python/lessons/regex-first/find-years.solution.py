import re


def find_years(text):
    return [int(y) for y in re.findall(r"\d\d\d\d", text)]
