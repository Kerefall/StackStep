**Артефакт** — файлы, сохранённые из запуска: собранная программа, отчёт тестов, снимки экрана. Скачать их можно со страницы запуска.

```text
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: npm ci && npm run build
      - uses: actions/upload-artifact@v4
        with:
          name: site
          path: dist/
          retention-days: 5
  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v5
        with:
          name: site
          path: dist/
      - run: ls dist
```

Так файлы попадают из одного задания в другое.
