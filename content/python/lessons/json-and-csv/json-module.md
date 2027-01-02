JSON — текстовый формат, похожий на словари и списки Python. В нём общаются сайты и программы:

```python
import json

user = {"name": "Оля", "age": 28, "tags": ["sql"], "email": None}
text = json.dumps(user, ensure_ascii=False)
print(text)
data = json.loads(text)
print(data["tags"][0], data == user)
```

Вывод:

```text
{"name": "Оля", "age": 28, "tags": ["sql"], "email": null}
sql True
```

`dumps` превращает данные в строку, `loads` — обратно. Для файлов есть `json.dump(data, f)` и `json.load(f)` без `s` на конце.

`ensure_ascii=False` оставляет русские буквы читаемыми, `indent=2` добавит отступы. Неверный текст вызовет `json.JSONDecodeError`, это разновидность `ValueError`.

Кортеж после сохранения и чтения станет списком, а ключи словаря — строками.
