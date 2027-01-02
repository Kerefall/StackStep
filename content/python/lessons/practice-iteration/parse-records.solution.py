def read_sales(lines):
    for line in lines:
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = line.split(";")
        if len(parts) != 2:
            continue
        try:
            yield parts[0], int(parts[1])
        except ValueError:
            continue
