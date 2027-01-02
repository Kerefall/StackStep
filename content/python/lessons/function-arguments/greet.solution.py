def greet(name, greeting="Привет", loud=False):
    text = f"{greeting}, {name}!"
    if loud:
        return text.upper()
    return text
