export default function Button({ children }) {
  return <button>{children}</button>;
}

export function Preview() {
  return <Button variant="danger" title="Действие необратимо">Удалить</Button>;
}
