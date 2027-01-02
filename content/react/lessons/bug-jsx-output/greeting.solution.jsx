export default function Greeting({ name }) {
  return <p>Привет, {name}!</p>
}

export function Preview() {
  return <Greeting name="Мира" />
}
