from datetime import date


def parse_line(line):
    parts = line.strip().split(" ", 2)
    if len(parts) != 3:
        return None
    try:
        day = date.fromisoformat(parts[0])
    except ValueError:
        return None
    return {"date": day, "level": parts[1], "message": parts[2]}
