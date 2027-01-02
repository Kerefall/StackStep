PAGES = {"/": "Главная", "/about": "О нас"}


def app(environ, start_response):
    text = PAGES.get(environ["PATH_INFO"])
    status = "200 OK"
    if text is None:
        status = "404 Not Found"
        text = "Нет такой страницы"
    start_response(status, [("Content-Type", "text/plain; charset=utf-8")])
    return [text.encode()]
