export default function Rating({ onRate }) {
  return (
    <div>
      <button onClick={() => onRate(1)}>Плохо</button>
      <button onClick={() => onRate(2)}>Нормально</button>
      <button onClick={() => onRate(3)}>Отлично</button>
    </div>
  );
}

export function Preview() {
  return <Rating onRate={(value) => console.log("Оценка", value)} />;
}
