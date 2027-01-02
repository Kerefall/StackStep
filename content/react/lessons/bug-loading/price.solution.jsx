import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query"

function Price({ id, loadPrice }) {
  const { data } = useQuery({
    queryKey: ["price", id],
    queryFn: () => loadPrice(id),
  })
  return <p>Цена: {data ?? "…"}</p>
}

const client = new QueryClient()

export default function Shop({ id, loadPrice }) {
  return (
    <QueryClientProvider client={client}>
      <Price id={id} loadPrice={loadPrice} />
    </QueryClientProvider>
  )
}

const demo = async id => id * 100
export function Preview() {
  return <Shop id={1} loadPrice={demo} />
}
