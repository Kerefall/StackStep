Файл `.github/workflows/ci.yml`:

```text
name: CI
on: [push, pull_request]

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v7
        with:
          node-version: "22"
      - run: npm ci
      - run: npm test
```

`run` выполняет команду, `uses` подключает готовое действие, `with` передаёт ему параметры. Шаг `checkout` нужен почти всегда: машина сначала пуста, вашего кода на ней нет. `permissions` ограничивает права процесса.

Если шаг завершится с ненулевым кодом, задание остановится и станет красным.
