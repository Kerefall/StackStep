`async def` описывает **корутину** — функцию, способную приостановиться. `await` говорит: «здесь придётся подождать, пусть пока поработают другие».

```python
import asyncio

async def boil(name, seconds):
    print(name, "на плите")
    await asyncio.sleep(seconds)
    return f"{name}: готово"

async def main():
    result = await boil("чай", 0.01)
    print(result)

asyncio.run(main())
```

Вывод:

```text
чай на плите
чай: готово
```

`asyncio.run` создаёт **цикл событий** — диспетчера, который решает, чья очередь. Его вызывают один раз, на самом верху программы.

Вызов `boil("чай", 1)` без `await` ничего не выполнит, а лишь создаст объект корутины. Python предупредит: `coroutine ... was never awaited`.

`await` разрешён только внутри `async def`.

Обычный `time.sleep(1)` или тяжёлый расчёт остановит **весь** цикл: очередь уступают только на `await`.
