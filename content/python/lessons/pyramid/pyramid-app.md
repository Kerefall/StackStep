**Pyramid** начинается с одного файла, как Flask, но рассчитан на рост: решений за вас он принимает мало, зато почти всё можно настроить.

```python
from wsgiref.simple_server import make_server
from pyramid.config import Configurator
from pyramid.response import Response

def hello(request):
    return Response(f"Привет, {request.matchdict['name']}!")

if __name__ == "__main__":
    with Configurator() as config:
        config.add_route("hello", "/hello/{name}")
        config.add_view(hello, route_name="hello")
        app = config.make_wsgi_app()
    make_server("127.0.0.1", 6543, app).serve_forever()
```

Маршрут и обработчик регистрируют **отдельно** и связывают по имени. Это многословнее декоратора, зато вся карта сайта собрана в одном месте.

Установка: `pip install pyramid`, затем откройте `http://127.0.0.1:6543/hello/Оля`.

Из сильных сторон — гибкая система прав: доступ можно описать для отдельного объекта, а не только для страницы.

## Стоит ли учить

Проект поддерживается, но выпуски редкие, а сообщество намного меньше, чем у Django и Flask. Новые проекты на нём начинают нечасто. Знать о нём полезно, если вы пришли в команду, где Pyramid уже работает. Он синхронный и основан на WSGI.
