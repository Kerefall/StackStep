В браузере потоков нет, этот пример запустите на своём компьютере:

```python
import time
from concurrent.futures import ThreadPoolExecutor

def load(name):
    time.sleep(1)
    return f"{name}: готово"

start = time.perf_counter()
with ThreadPoolExecutor(max_workers=3) as pool:
    for line in pool.map(load, ["a", "b", "c"]):
        print(line)
print(round(time.perf_counter() - start), "с")
```

Вместо трёх секунд пройдёт около одной: пока один поток ждёт, работают другие. `ThreadPoolExecutor` — удобная надстройка. Под ней модуль `threading`, где поток создают вручную: `Thread(target=load, args=("a",))`, затем `start()` и `join()`.
