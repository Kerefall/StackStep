import re


def to_seconds(text):
    m = re.fullmatch(r"(?:(\d+)h)?(?:(\d+)m)?", text)
    if not text or not m:
        raise ValueError(f"непонятная длительность: {text!r}")
    hours, minutes = m.groups()
    return int(hours or 0) * 3600 + int(minutes or 0) * 60
