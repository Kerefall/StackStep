```text
on:
  push:
    branches: [main]
  pull_request:
    paths:
      - "src/**"
      - "package-lock.json"
  workflow_dispatch:
    inputs:
      version:
        description: Номер версии
        required: true
```

- `push` — отправка; здесь только в `main`;
- `pull_request` — открытие PR и новые коммиты в нём; `paths` ограничивает по файлам;
- `workflow_dispatch` — кнопка **Run workflow** на сайте, можно спросить параметры. Файл должен быть в основной ветке.

Есть и другие события: `release`, `issues`, `workflow_call` (вызов из другого процесса).

Частая ошибка — `on: [push, pull_request]` без фильтра: для ветки с открытым PR всё запустится дважды. Ограничьте `push` веткой `main`.
