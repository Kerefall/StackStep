Раньше сведения о проекте были разбросаны по `setup.py`, `setup.cfg` и `requirements.txt`. Теперь стандартное место — `pyproject.toml`:

```text
[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[project]
name = "coffee-bot"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = ["httpx>=0.27"]

[project.scripts]
coffee = "coffee_bot.main:run"

[dependency-groups]
dev = ["pytest", "ruff"]

[tool.ruff]
line-length = 100
```

- `[project]` — имя, версия и зависимости программы;
- `[dependency-groups]` — то, что нужно только разработчикам;
- `[project.scripts]` — команда, которая появится после установки;
- `[build-system]` — чем собирать пакет для публикации;
- `[tool.…]` — настройки отдельных инструментов.

В `dependencies` указывают допустимые диапазоны. Точные версии записывает отдельный **файл блокировки** (lock-файл), его создаёт менеджер проекта.
