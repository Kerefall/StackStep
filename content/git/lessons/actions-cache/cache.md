Машина каждый раз чистая, и зависимости скачиваются заново. **Кеш** сохраняет папку между запусками. Действия `setup-*` умеют делать это сами:

```text
- uses: actions/setup-node@v7
  with:
    node-version: "22"
    cache: npm
- run: npm ci
```

Для остального есть `actions/cache`:

```text
- uses: actions/cache@v4
  with:
    path: ~/.cache/pip
    key: pip-${{ runner.os }}-${{ hashFiles('requirements.txt') }}
    restore-keys: pip-${{ runner.os }}-
```
