**uv** — менеджер проектов от Astral, авторов ruff. Он заменяет сразу pip, venv, pyenv и pip-tools, написан на Rust и работает заметно быстрее pip:

```text
uv init coffee
cd coffee
uv add httpx
uv add --dev pytest
uv run main.py
uv run pytest
```

- `uv init` создаёт `pyproject.toml`, `.python-version` и заготовку кода;
- `uv add` добавляет зависимость и обновляет окружение;
- `uv run` запускает команду, сам создав окружение и проверив версии;
- `uv sync` приводит окружение в точное соответствие с файлом `uv.lock`.

`uv.lock` хранит точные версии всех пакетов. Вручную его не правят, но в Git кладут.

Ещё uv устанавливает сам Python (`uv python install 3.14`) и запускает инструменты без установки в проект: `uvx ruff check`.

Если проект живёт на `requirements.txt`, переходить сразу не обязательно: команда `uv pip install -r requirements.txt` работает как обычный pip, только быстрее.
