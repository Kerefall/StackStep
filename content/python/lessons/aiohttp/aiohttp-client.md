**aiohttp** содержит и HTTP-клиент, и веб-сервер, оба на `asyncio`. Чаще его берут ради клиента:

```python
import asyncio
import aiohttp

async def status(session, url):
    async with session.get(url) as response:
        return url, response.status

async def main():
    urls = ["https://python.org", "https://pypi.org"]
    async with aiohttp.ClientSession() as session:
        print(await asyncio.gather(*(status(session, u) for u in urls)))

asyncio.run(main())
```

Сессию создают **одну** на программу: она переиспользует соединения. Новая сессия на каждый запрос работает медленнее.

Сервер выглядит так:

```python
from aiohttp import web

async def hello(request):
    return web.Response(text="Привет, " + request.match_info["name"])

app = web.Application()
app.add_routes([web.get("/{name}", hello)])
# web.run_app(app)
```

Установка: `pip install aiohttp`. Запускайте на своём компьютере, в браузере курса сети нет.

Для API с проверкой данных удобнее FastAPI. Сервер aiohttp берут для сервисов с WebSocket и множеством долгих соединений. Если нужен один клиент и для обычного, и для асинхронного кода, посмотрите на `httpx`.
