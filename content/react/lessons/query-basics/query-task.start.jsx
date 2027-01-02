import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";

export default function Cities({ country, loadCities }) {
  return <p>Загрузка…</p>;
}

const client = new QueryClient();
const fakeLoad = async () => ["Тула", "Омск"];

export function Preview() {
  return (
    <QueryClientProvider client={client}>
      <Cities country="ru" loadCities={fakeLoad} />
    </QueryClientProvider>
  );
}
