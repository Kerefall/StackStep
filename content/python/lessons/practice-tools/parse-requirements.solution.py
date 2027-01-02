import re


def parse_requirements(text):
    result = {}
    for line in text.splitlines():
        line = line.split("#")[0].strip()
        if not line:
            continue
        name, condition = re.fullmatch(r"([\w.-]+)\s*(.*)", line).groups()
        result[name.lower()] = condition
    return result
