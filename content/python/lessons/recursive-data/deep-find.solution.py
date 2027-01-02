def find_all(data, key):
    found = []
    if isinstance(data, dict):
        for k, value in data.items():
            if k == key:
                found.append(value)
            found += find_all(value, key)
    elif isinstance(data, list):
        for item in data:
            found += find_all(item, key)
    return found
