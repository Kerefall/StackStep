import re


def extract_prices(text):
    return [int(x) for x in re.findall(r"\d+", text)]
