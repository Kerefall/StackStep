import re


def extract_prices(text):
    found = re.findall(r"\d+\s*руб", text)
    return [int(re.search(r"\d+", part).group()) for part in found]
