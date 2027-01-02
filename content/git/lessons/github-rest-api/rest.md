Почти всё, что есть на сайте, доступно программам. **REST API** отвечает на запросы по адресам вида `https://api.github.com/repos/владелец/проект/issues`:

```text
curl -H "Accept: application/vnd.github+json" \
     -H "X-GitHub-Api-Version: 2022-11-28" \
     https://api.github.com/repos/git/git
```

Ответ приходит в JSON. Заголовок `X-GitHub-Api-Version` закрепляет версию, чтобы обновление API не сломало программу. Список поддерживаемых версий есть в документации.

Действие определяет метод: `GET` — прочитать, `POST` — создать, `PATCH` — изменить, `DELETE` — удалить.

Через GitHub CLI короче, вход уже учтён:

```text
gh api repos/git/git --jq .stargazers_count
```
