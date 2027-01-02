Читать TOML умеет стандартный модуль `tomllib`: `tomllib.loads(text)` возвращает словарь. Напишите функцию `all_dependencies(text)`. Она возвращает отсортированный список без повторов из `project.dependencies` и всех групп `dependency-groups`. Разделов может не быть.

```text
all_dependencies('[project]\ndependencies = ["httpx"]\n[dependency-groups]\ndev = ["ruff"]')  →  ['httpx', 'ruff']
```
