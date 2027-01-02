import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

async function request(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`Ошибка ${response.status}`);
  return response.json();
}

async function fetchTodos() {
  return request("/api/todos");
}

async function updateTodo(id, done) {
  return request(`/api/todos/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ done }),
  });
}

export default function Todos() {
  const queryClient = useQueryClient();
  const { data, isPending, isError } = useQuery({ queryKey: ["todos"], queryFn: fetchTodos });
  const toggle = useMutation({
    mutationFn: ({ id, done }) => updateTodo(id, done),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["todos"] }),
  });

  if (isPending) return <p>Загрузка…</p>;
  if (isError) return <p role="alert">Нет связи</p>;

  return (
    <div>
      <p>Готово: {data.filter((todo) => todo.done).length} из {data.length}</p>
      <ul>
        {data.map((todo) => (
          <li key={todo.id}>
            <label>
              <input
                type="checkbox"
                checked={todo.done}
                onChange={() => toggle.mutate({ id: todo.id, done: !todo.done })}
              />{" "}
              {todo.title}
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

// В живом просмотре сети нет, поэтому вы увидите сообщение об ошибке.
export function Preview() {
  return <QueryClientProvider client={client}><Todos /></QueryClientProvider>;
}
