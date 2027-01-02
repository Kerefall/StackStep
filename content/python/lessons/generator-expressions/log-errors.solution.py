def error_chars(lines):
    return sum(len(line) for line in lines if line.startswith("ERROR"))
