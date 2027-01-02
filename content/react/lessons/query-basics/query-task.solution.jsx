import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";

export default function Cities({ country, loadCities }) {
  const { data, isPending, isError } = useQuery({
    queryKey: ["cities", country],
    queryFn: () => loadCities(country),
  });

  if (isPending) return <p>Загрузка…</p>;
  if (isError) return <p role="alert">Ошибка загрузки</p>;
  return (
    <ul>
      {data.map((city) => <li key={city}>{city}</li>)}
    </ul>
  );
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
