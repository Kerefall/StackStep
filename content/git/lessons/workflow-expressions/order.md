Задания параллельны, пока вы не укажете зависимость:

```text
jobs:
  test:
    runs-on: ubuntu-latest
    steps: [...]
  deploy:
    needs: test
    if: github.ref_name == 'main'
    runs-on: ubuntu-latest
    steps: [...]
```

`deploy` начнётся только после успешного `test`. Если тесты упадут, он будет пропущен.
