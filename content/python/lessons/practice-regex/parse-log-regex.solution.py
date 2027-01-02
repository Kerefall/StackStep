import re

LINE = re.compile(
    r"(?P<ip>[\d.]+) (?P<method>[A-Z]+) (?P<path>/\S*) (?P<status>\d{3}) (?P<ms>\d+)ms"
)


def parse(line):
    m = LINE.fullmatch(line.strip())
    if not m:
        return None
    data = m.groupdict()
    data["status"] = int(data["status"])
    data["ms"] = int(data["ms"])
    return data
