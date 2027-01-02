import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

async function fetchTodos() {
  return [];
}

async function updateTodo(id, done) {}

export default function Todos() {
  return <p>Загрузка…</p>;
}

const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

// В живом просмотре сети нет, поэтому вы увидите сообщение об ошибке.
export function Preview() {
  return <QueryClientProvider client={client}><Todos /></QueryClientProvider>;
}
