def phone_of(book: dict[str, str], name: str) -> str | None:
    phone = book.get(name)
    if phone is None:
        return None
    return phone.replace(" ", "").replace("-", "")
