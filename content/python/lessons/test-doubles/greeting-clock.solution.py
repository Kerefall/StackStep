def hello(name, get_hour):
    hour = get_hour()
    if hour < 12:
        greeting = "Доброе утро"
    elif hour <= 17:
        greeting = "Добрый день"
    else:
        greeting = "Добрый вечер"
    return f"{greeting}, {name}"
