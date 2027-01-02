function Author() {
  return <p>Автор: Анна</p>;
}

export default function Article() {
  return (
    <article>
      <h2>Первая статья</h2>
      <Author />
    </article>
  );
}
