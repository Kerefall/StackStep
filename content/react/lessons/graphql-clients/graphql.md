В обычном REST API каждый адрес отдаёт фиксированный набор полей. В **GraphQL** адрес один, а список полей пишет клиент:

```graphql
query GetCourse($id: ID!) {
  course(id: $id) {
    title
    author { name }
  }
}
```

Сервер вернёт только название и имя автора. Это экономит запросы, когда экрану нужны связанные данные, но требует GraphQL на сервере.

**Apollo Client** — самый распространённый клиент:

```jsx
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";

const GET_COURSE = gql`
  query GetCourse($id: ID!) { course(id: $id) { id title } }
`;

function Course({ id }) {
  const { data, loading, error } = useQuery(GET_COURSE, { variables: { id } });
  if (loading) return <p>Загрузка…</p>;
  if (error) return <p role="alert">Ошибка</p>;
  return <h1>{data.course.title}</h1>;
}
```

Приложение оборачивают в `ApolloProvider`. С четвёртой версии хуки импортируют из `@apollo/client/react`.
