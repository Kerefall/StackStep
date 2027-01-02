import re


def to_seconds(text):
    m = re.search(r"(\d+)m", text)
    return int(m.group(1)) * 60
