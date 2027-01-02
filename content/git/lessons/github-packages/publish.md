Обычно пакет публикует GitHub Actions. В рабочем процессе есть временный `GITHUB_TOKEN`, личный токен не нужен:

```text
permissions:
  contents: read
  packages: write
steps:
  - uses: actions/checkout@v6
  - run: echo "$TOKEN" | docker login ghcr.io -u "$GITHUB_ACTOR" --password-stdin
    env:
      TOKEN: ${{ secrets.GITHUB_TOKEN }}
  - run: docker build -t ghcr.io/cafe-team/site:1.0.0 .
  - run: docker push ghcr.io/cafe-team/site:1.0.0
```

С вашего компьютера для входа нужен personal access token (classic) с правом `read:packages` или `write:packages`. Перед публикацией проверьте содержимое: файл `.env` внутри образа — такая же утечка, как в коммите.
