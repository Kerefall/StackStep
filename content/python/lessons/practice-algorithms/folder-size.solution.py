def folder_size(folder):
    total = 0
    for item in folder.values():
        if isinstance(item, dict):
            total += folder_size(item)
        else:
            total += item
    return total
