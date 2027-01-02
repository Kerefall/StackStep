def split_name(full):
    parts = full.split()
    if len(parts) != 2:
        return None
    return parts[0], parts[1]
