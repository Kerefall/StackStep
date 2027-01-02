import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export default function Notes({ loadNotes, addNote }) {
  const { data = [] } = useQuery({ queryKey: ["notes"], queryFn: loadNotes });

  function handleSubmit(event) {
    event.preventDefault();
    const text = new FormData(event.currentTarget).get("text");
  }

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <label>Заметка <input name="text" /></label>
        <button>Добавить</button>
      </form>
      <ul>{data.map((note) => <li key={note}>{note}</li>)}</ul>
    </div>
  );
}

const client = new QueryClient();
const serverNotes = ["Купить чай"];

export function Preview() {
  return (
    <QueryClientProvider client={client}>
      <Notes loadNotes={async () => [...serverNotes]} addNote={async (text) => { serverNotes.push(text); }} />
    </QueryClientProvider>
  );
}
