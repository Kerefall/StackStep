Склеивать пути из строк ненадёжно: в Windows разделитель `\`, в остальных системах `/`. Модуль `pathlib` берёт это на себя:

```python
from pathlib import Path

folder = Path("reports")
folder.mkdir(exist_ok=True)
(folder / "may.txt").write_text("май", encoding="utf-8")
(folder / "june.csv").write_text("a;b", encoding="utf-8")

file = folder / "may.txt"
print(file.name, file.stem, file.suffix)
print(file.exists(), file.read_text(encoding="utf-8"))
```

Вывод:

```text
may.txt may .txt
True май
```

Оператор `/` соединяет части пути. `read_text` и `write_text` удобны для небольших файлов.
