async function request(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`Ошибка ${response.status}`);
  return response.json();
}

function getTodos() {
  return request("/api/todos");
}

function addTodo(title) {
  return request("/api/todos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
}

export default function Info() {
  return <p>Запросы проверяются тестами</p>;
}
