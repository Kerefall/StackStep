**Tornado** — и сервер, и фреймворк. Он появился задолго до `asyncio` и одним из первых в Python держал тысячи открытых соединений в одном потоке.

```python
import asyncio
import tornado

class Hello(tornado.web.RequestHandler):
    def get(self):
        self.write("Привет!")

async def main():
    app = tornado.web.Application([(r"/", Hello)])
    app.listen(8888)
    await asyncio.Event().wait()

if __name__ == "__main__":
    asyncio.run(main())
```

Обработчик — класс, методы которого названы по HTTP-методам. Последняя строка `main` ждёт бесконечно, чтобы сервер не завершился.

Сейчас Tornado работает на том же цикле событий, что и `asyncio`, поэтому их библиотеки совместимы. WSGI-приложением он не является, запускают его собственным сервером.

Установка: `pip install tornado`, затем откройте `http://127.0.0.1:8888`.

## Где он нужен

Tornado поддерживается, на нём работают серверы Jupyter. Но новый API сегодня чаще начинают на FastAPI: проверка данных и документация там есть сразу. Tornado выбирают для WebSocket и долгих соединений или там, где он уже используется.
