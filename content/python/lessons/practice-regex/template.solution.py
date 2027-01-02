import re


def render(template, values):
    def replace(m):
        key = m.group(1)
        if key in values:
            return str(values[key])
        return m.group(0)

    return re.sub(r"\{(\w+)\}", replace, template)
