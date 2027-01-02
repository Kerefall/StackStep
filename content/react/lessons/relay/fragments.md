На странице пять компонентов, и каждому нужны свои поля. Если запрос один наверху, при правке карточки придётся помнить и о нём. **Relay**, клиент GraphQL от Meta, решает это **фрагментами**: компонент сам объявляет, что ему нужно.

```jsx
import { graphql, useFragment, useLazyLoadQuery } from "react-relay";

function AuthorCard({ author }) {
  const data = useFragment(
    graphql`
      fragment AuthorCard_author on Author { name avatarUrl }
    `,
    author
  );
  return <p>{data.name}</p>;
}

function CoursePage({ id }) {
  const data = useLazyLoadQuery(
    graphql`
      query CoursePageQuery($id: ID!) {
        course(id: $id) { title author { ...AuthorCard_author } }
      }
    `,
    { id }
  );
  return <><h1>{data.course.title}</h1><AuthorCard author={data.course.author} /></>;
}
```

Родитель включает фрагмент, не зная его полей, и даже не может их прочитать: Relay их скрывает. Убрали поле из карточки — оно исчезло из запроса.

Запросы собирает и проверяет **компилятор** по схеме сервера, имена обязаны начинаться с имени файла. Ожидание идёт через `Suspense`.

Relay строг и требует подготовки: схема, компилятор, соглашения на сервере. Это окупается в очень больших приложениях. В небольшом проще начать с Apollo или urql.
