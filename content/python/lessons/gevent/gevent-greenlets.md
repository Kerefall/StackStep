**gevent** — не фреймворк, а сетевая библиотека. Она запускает тысячи лёгких потоков, **гринлетов**, внутри одного настоящего потока. Слов `async` и `await` нет: переключение происходит само, когда гринлет ждёт сеть.

```python
from gevent import monkey
monkey.patch_all()

import gevent
import requests

def load(url):
    return requests.get(url, timeout=5).status_code

jobs = [gevent.spawn(load, u) for u in ["https://python.org", "https://pypi.org"]]
gevent.joinall(jobs)
print([job.value for job in jobs])
```

`patch_all()` подменяет части стандартной библиотеки версиями, которые умеют уступать. Поэтому синхронный `requests` стал конкурентным без переделки. Вызов должен стоять **первым**, до остальных импортов, иначе часть модулей запомнит старые функции.

Установка: `pip install gevent`.

## gevent или asyncio

`asyncio` входит в Python, места переключения в нём видны по `await`. В gevent они скрыты, ошибки гонки искать труднее, а библиотеки на C подменой не затрагиваются.

Новый проект начинайте на `asyncio`. gevent выручает, когда большое синхронное приложение, например на Flask, нужно научить держать много соединений. Расчёты он не ускоряет.
