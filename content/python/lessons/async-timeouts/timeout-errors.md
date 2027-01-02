Сеть может не ответить никогда. Ограничение задаёт `asyncio.timeout`:

```python
import asyncio

async def slow():
    try:
        await asyncio.sleep(10)
    finally:
        print("уборка")

async def main():
    try:
        async with asyncio.timeout(0.01):
            await slow()
    except TimeoutError:
        print("слишком долго")

    async def bad():
        raise ValueError("сбой")
    print(await asyncio.gather(asyncio.sleep(0, "ок"), bad(), return_exceptions=True))

asyncio.run(main())
```

Вывод:

```text
уборка
слишком долго
['ок', ValueError('сбой')]
```

По истечении срока корутина **отменяется**: внутри неё возникает `CancelledError`, и `finally` успевает сработать. Снаружи вы ловите `TimeoutError`.

Не глотайте `CancelledError`. Если поймали его ради уборки, вызовите `raise`, иначе отмена не сработает.

С `return_exceptions=True` исключения попадают в список результатов. Одна ошибка не заслонит остальные ответы, но проверить список обязаны вы сами.
