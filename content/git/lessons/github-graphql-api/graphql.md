В REST форма ответа задана сервером: чтобы узнать заголовок PR, его метки и автора последнего отзыва, нужно несколько запросов и получается много лишнего. **GraphQL** принимает описание нужных данных:

```text
query {
  repository(owner: "cafe-team", name: "site") {
    pullRequests(first: 5, states: OPEN) {
      nodes {
        title
        author { login }
        labels(first: 3) { nodes { name } }
      }
    }
  }
}
```

Ответ повторяет форму запроса. Адрес один: `https://api.github.com/graphql`, метод `POST`, токен обязателен. Попробовать можно так: `gh api graphql -f query='...'`.

Изменения делают **мутациями** (`mutation`).
