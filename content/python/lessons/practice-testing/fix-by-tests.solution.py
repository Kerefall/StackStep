def paginate(items, page, size):
    if page < 1:
        raise ValueError("номер страницы начинается с 1")
    start = (page - 1) * size
    return items[start:start + size]
